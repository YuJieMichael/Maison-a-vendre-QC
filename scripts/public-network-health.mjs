import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { JSDOM } from 'jsdom';
import { dirname } from 'node:path';

const origins = ['https://maisonavendreqc.ca', 'https://motelavendre.ca', 'https://garderieavendreqc.ca'];
const siblingOrigins = new Set(origins);
const concurrency = 6;
const propertyRoute = /^\/(?:fr|en|zh)\/proprietes\/(\d+)\/$/;
const articleRoute = /^\/ressources\/[^/]+\/(?:fr|en|zh)\/$/;
const readOnlyLink = url => !/\/(?:newsletter\/(?:confirm|unsubscribe)|logout|signout)(?:\/|$)/i.test(url.pathname);
const dateNow = Date.now();

async function concurrent(items, fn) {
  const results = [];
  let next = 0;
  await Promise.all(Array.from({length: Math.min(concurrency, items.length)}, async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await fn(items[index]);
    }
  }));
  return results;
}

async function fetchPage(address) {
  const started = performance.now();
  let current = address;
  const redirects = [];
  try {
    for (let hop = 0; hop < 5; hop++) {
      const response = await fetch(current, {redirect:'manual', signal:AbortSignal.timeout(20000), headers:{'User-Agent':'PublicWebsiteHealth/1.0'}});
      if (response.status >= 300 && response.status < 400 && response.headers.has('location')) {
        const target = new URL(response.headers.get('location'), current);
        redirects.push({status:response.status, target:target.href});
        await response.body?.cancel();
        if (!siblingOrigins.has(target.origin)) return {status:response.status, redirects, externalRedirect:true};
        current = target.href;
        continue;
      }
      const mime = response.headers.get('content-type') || '';
      const elapsed = Math.round(performance.now() - started);
      const body = await response.text();
      return {status:response.status, redirects, current, elapsed, mime, body, robots:response.headers.get('x-robots-tag') || '', bytes:Buffer.byteLength(body)};
    }
    return {status:null, redirects, error:'Redirect limit exceeded'};
  } catch (error) {
    return {status:null, redirects, error:error.message};
  }
}

async function sitemapUrls(origin, robots) {
  const discovered = [...robots.matchAll(/^sitemap:\s*(\S+)/gim)].map(match => match[1]);
  if (!discovered.length) throw Error('No sitemap advertised by robots.txt');
  const visited = new Set();
  const entries = new Set();
  async function visit(address) {
    if (visited.has(address)) return;
    if (visited.size >= 100 || new URL(address).origin !== origin) throw Error('Invalid sitemap address: '+address);
    visited.add(address);
    const response = await fetchPage(address);
    if (response.status !== 200 || response.redirects.length) throw Error('Sitemap HTTP failure: '+address);
    const dom = new JSDOM(response.body, {contentType:'text/xml'});
    try {
      const doc = dom.window.document;
      const kind = doc.documentElement.localName;
      if (kind !== 'urlset' && kind !== 'sitemapindex') throw Error('Invalid sitemap XML: '+address);
      for (const entry of doc.documentElement.children) {
        const loc = [...entry.children].find(child => child.localName === 'loc')?.textContent.trim();
        if (!loc) throw Error('Missing sitemap loc: '+address);
        const url = new URL(loc);
        if (url.origin !== origin || url.hash || url.search || url.username || url.password) throw Error('Invalid sitemap loc: '+loc);
        if (kind === 'sitemapindex') await visit(url.href);
        else entries.add(url.href);
      }
    } finally { dom.window.close(); }
  }
  for (const address of discovered) await visit(address);
  // Check the conventional sitemap too when a separate index is advertised.
  if (!visited.has(origin+'/sitemap.xml')) await visit(origin+'/sitemap.xml');
  if (!entries.size) throw Error('Empty sitemap');
  return {maps:[...visited], entries:[...entries]};
}

function inspectHtml(address, response) {
  const dom = new JSDOM(response.body, {url:response.current});
  try {
    const doc = dom.window.document;
    const canonical = doc.querySelector('link[rel="canonical"]')?.getAttribute('href');
    const robots = Array.from(doc.querySelectorAll('meta[name="robots"],meta[name="googlebot"]'), meta=>meta.content).join(',')+','+response.robots;
    const links = new Set();
    for (const anchor of doc.querySelectorAll('a[href],link[rel="alternate"][hreflang]')) {
      try {
        const href = new URL(anchor.getAttribute('href'), response.current);
        if (!siblingOrigins.has(href.origin) || !readOnlyLink(href)) continue;
        href.hash = '';
        if (href.href !== address) links.add(href.href);
      } catch { /* A malformed or non-HTTP link is not crawled. */ }
    }
    const dates = [];
    if (articleRoute.test(new URL(address).pathname)) {
      for (const script of doc.querySelectorAll('script[type="application/ld+json"]')) {
        try {
          const visit = value => {
            if (!value || typeof value !== 'object') return;
            if (typeof value.datePublished === 'string') dates.push(value.datePublished);
            for (const child of Object.values(value)) visit(child);
          };
          visit(JSON.parse(script.textContent));
        } catch { /* Invalid JSON is covered by page-template tests. */ }
      }
      const published = doc.querySelector('meta[property="article:published_time"],article time[datetime]');
      if (published) dates.push(published.getAttribute('content') || published.getAttribute('datetime'));
    }
    return {canonical,robots,links:[...links],dates:dates.filter(value=>Number.isFinite(Date.parse(value))),title:doc.title};
  } finally { dom.window.close(); }
}

const report = {checkedAt:new Date().toISOString(),sites:{},issues:[]};

const allListed = new Set();
const pages = new Map();
const issue = (site, type, url, detail) => report.issues.push({site,type,url,detail});
for (const origin of origins) {
  try {
    const robots = await fetchPage(origin+'/robots.txt');
    if (robots.status !== 200) throw Error('robots.txt unavailable');
    const groups=robots.body.replace(/\r/g,'').split(/\n\s*\n/);
    if(groups.some(group=>/^user-agent:\s*\*\s*$/im.test(group)&&/^disallow:\s*\/\s*$/im.test(group))) issue(origin,'robots-blocking',origin+'/robots.txt','Wildcard crawler group disallows the entire site');
    const sitemap = await sitemapUrls(origin,robots.body);

    sitemap.entries.forEach(url=>allListed.add(url));
    report.sites[origin]={sitemaps:sitemap.maps,listed:sitemap.entries.length,checked:0,listingIds:[],latestArticle:null,sampleArticle:null,homepageMs:{},homepageBytes:{},robots:robots.body};
  } catch(error) { issue(origin,'sitemap',origin,error.message); }
}
await concurrent([...allListed],async address=>{
  const origin = new URL(address).origin;
  const site=report.sites[origin];
  const response = await fetchPage(address);
  site.checked++;
  if(response.status!==200 || response.redirects.length) {
    issue(origin,'sitemap-response',address,JSON.stringify({status:response.status,redirects:response.redirects,error:response.error}));
    return;
  }
  if(!/html/i.test(response.mime)) { issue(origin,'sitemap-content',address,response.mime); return; }
  const page=inspectHtml(address,response);
  pages.set(address,page);
  if(page.canonical!==address) issue(origin,'canonical',address,page.canonical||'missing');
  if(/\bnoindex\b/i.test(page.robots)) issue(origin,'noindex',address,page.robots);
  if(!page.title) issue(origin,'missing-title',address,'Empty document title');
  const pathname=new URL(address).pathname;
  const listing=propertyRoute.exec(pathname);
  if(listing && !/\bnoindex\b/i.test(page.robots)) site.listingIds.push(listing[1]);
  for(const date of page.dates) if(!site.latestArticle||Date.parse(date)>Date.parse(site.latestArticle)) {site.latestArticle=date;site.sampleArticle=address;}
  if(/^\/(?:fr|en|zh)\/$/.test(pathname)){site.homepageMs[pathname]=response.elapsed;site.homepageBytes[pathname]=response.bytes;}
});
const targets=new Map();
for (const [source,page] of pages) for(const target of page.links) if(!allListed.has(target)) {
  if(!targets.has(target))targets.set(target,source);
}
await concurrent([...targets],async ([address,source])=>{
  const origin=new URL(address).origin;
  const response=await fetchPage(address);
  if(response.status===null||response.status>=400) issue(origin,'broken-link',address,JSON.stringify({source,status:response.status,error:response.error}));
  else if(response.redirects.length>1) issue(origin,'redirect-chain',address,JSON.stringify({source,redirects:response.redirects}));
});
for (const [origin,site] of Object.entries(report.sites)) {
  site.listingIds=[...new Set(site.listingIds)].sort();
  site.linkTargets=[...targets.keys()].filter(url=>new URL(url).origin===origin).length;
  if(!site.listingIds.length) issue(origin,'listing-count',origin,'No indexed property detail pages found');
  if(!site.latestArticle||dateNow-Date.parse(site.latestArticle)>2*86400000) issue(origin,'blog-stale',origin,'Newest published article: '+(site.latestArticle||'unknown'));
  for(const [url,ms] of Object.entries(site.homepageMs)) if(ms>5000) issue(origin,'slow-homepage',origin+url,ms+' ms before body download');
}
for(const [origin,address,check] of [
  [origins[1],origins[1]+'/api/newsletter/status',data=>data.available===true],
  [origins[1],origins[1]+'/api/enquiry/status',data=>data.ready===true],
  [origins[2],'https://usngcexxobcpjncuwaxo.supabase.co/functions/v1/garderie-intake/health',data=>data.ready===true&&data.newsletter===true]
]){
  try {
    const result=await fetchPage(address);
    if(result.status!==200||!check(JSON.parse(result.body)))issue(origin,'intake-unavailable',address,'Read-only service health check failed');
  }catch(error){issue(origin,'intake-unavailable',address,error.message);}
}
if(process.env.SEO_PUBLIC_CATALOGUE_KEY){
  const address='https://usngcexxobcpjncuwaxo.supabase.co/functions/v1/maison-newsletter';
  try{
    const response=await fetch(address,{method:'POST',signal:AbortSignal.timeout(15000),headers:{origin:origins[0],apikey:process.env.SEO_PUBLIC_CATALOGUE_KEY,'content-type':'application/json'},body:JSON.stringify({action:'status'})});
    if(!response.ok||!(await response.json()).available)issue(origins[0],'newsletter-unavailable',address,'Read-only status check failed');
  }catch(error){issue(origins[0],'newsletter-unavailable',address,error.message);}
}
let previous;
try { previous=JSON.parse(await readFile(process.env.HEALTH_PREVIOUS||'health-previous/report.json','utf8')); }
catch(error){ if(error.code!=='ENOENT')throw error; }
if(previous)for(const [origin,site] of Object.entries(report.sites)){
  const before=previous.sites?.[origin];
  if(!before)continue;
  if(before.robots && before.robots!==site.robots)issue(origin,'robots-changed',origin+'/robots.txt','Robots rules changed since the previous successful run');
  const missing=before.listingIds.filter(id=>!site.listingIds.includes(id));
  if(missing.length>=Math.max(2,Math.ceil(before.listingIds.length*.2)))issue(origin,'listing-decrease',origin,missing.join(', '));
  for(const [url,size] of Object.entries(site.homepageBytes)) if(before.homepageBytes?.[url]&&size>before.homepageBytes[url]*1.25&&size-before.homepageBytes[url]>25000)issue(origin,'homepage-size-increase',origin+url,`${before.homepageBytes[url]} → ${size} bytes`);
}
const output=process.env.HEALTH_OUTPUT||'public-health/report.json';
 
await mkdir(dirname(output),{recursive:true});
await writeFile(output,JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({sites:report.sites,issues:report.issues},null,2));
if(report.issues.length)process.exitCode=1;