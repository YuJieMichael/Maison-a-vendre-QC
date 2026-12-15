import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';

const production = 'https://maisonavendreqc.ca';
const host = new URL(process.argv[2] || production).origin;
const output = process.argv[3] || 'docs/seo/production-baseline';
const limit = Number(process.env.SEO_AUDIT_MAX_URLS || 1200);
if (!Number.isInteger(limit) || limit < 1 || limit > 10000) throw Error('Invalid crawl limit');
const sitemapMembership = new Map();
const records = new Map();
const sitemapChecks = [];

function inScope(value, from = host) {
  try {
    const url = new URL(value, from);
    if (url.origin !== host) return null;
    url.hash = '';
    // Keep functional parameters in the inventory and discard campaign identifiers.
    for (const name of [...url.searchParams.keys()]) {
      if (/^(utm_|gclid$|gbraid$|wbraid$|fbclid$|msclkid$)/i.test(name)) url.searchParams.delete(name);
    }
    url.searchParams.sort();
    return url.href;
  } catch { return null; }
}

async function get(url) {
  return fetch(url, { headers:{'accept-encoding':'identity'}, redirect:'manual', signal:AbortSignal.timeout(15000) });
}

async function sitemap(url) {
  if (sitemapChecks.some(entry => entry.url === url)) return;
  sitemapChecks.push({url});
  const check = sitemapChecks.at(-1);
  try {
    const response = await get(url);
    check.status = response.status;
    if (!response.ok) return;
    const xml = new JSDOM(await response.text(), {contentType:'text/xml'});
    try {
      const document = xml.window.document;
      if (document.documentElement.localName === 'sitemapindex') {
        for (const node of document.querySelectorAll('sitemap > loc')) {
          const child = inScope(node.textContent.trim());
          if (child && sitemapChecks.length < 100) await sitemap(child);
        }
      } else if (document.documentElement.localName === 'urlset') {
        for (const node of document.querySelectorAll('url > loc')) {
          const page = inScope(node.textContent.trim());
          if (!page) continue;
          const entries = sitemapMembership.get(page) || [];
          entries.push({sitemap:url, lastmod:node.parentNode.querySelector('lastmod')?.textContent || null});
          sitemapMembership.set(page,entries);
        }
      } else {
        check.error = 'Unexpected document type';
      }
    } finally { xml.window.close(); }
  } catch (error) { check.error = error.name; }
}

function typeOf(pathname) {
  if (/^\/(?:en|fr|zh)?\/?$/.test(pathname)) return 'home';
  if (/\/proprietes\/\d+\/?$/.test(pathname)) return 'property';
  if (/\/proprietes\/ville\//.test(pathname)) return 'city';
  if (/\/proprietes\/?$/.test(pathname)) return 'catalogue';
  if (/\/proprietes\//.test(pathname)) return 'category or legacy detail';
  if (/\/faq\/?$/.test(pathname)) return 'faq';
  if (/^\/ressources\//.test(pathname)) return 'article';
  if (/\/(?:resources|ressources)\/?$/.test(pathname)) return 'resources';
  return 'utility or legacy';
}

async function inspect(url) {
  const pathname = new URL(url).pathname;
  const row = {url, pageType:typeOf(pathname), httpStatus:null, googleSelectedCanonical:null,
    searchConsoleIndexingStatus:null, impressions:null, clicks:null, ctr:null, averagePosition:null,
    sitemap:sitemapMembership.get(url) || [], incomingLinks:[], depth:null, links:[]};
  records.set(url,row);
  try {
    const response = await get(url);
    row.httpStatus = response.status;
    row.xRobotsTag = response.headers.get('x-robots-tag');
    row.location = response.headers.get('location');
    row.contentType = response.headers.get('content-type');
    const html = await response.text();
    if (!/^\s*(?:<!doctype html\b|<html\b)/i.test(html)) {
      if (response.ok) row.error = 'Expected an HTML document';
      return;
    }
    const page = new JSDOM(html, {url});
    try {
      const doc = page.window.document;
      row.language = doc.documentElement.lang || null;
      row.robots = doc.querySelector('meta[name=robots]')?.content || null;
      row.canonical = doc.querySelector('link[rel=canonical]')?.href || null;
      row.hreflang = Object.fromEntries([...doc.querySelectorAll('link[hreflang]')].map(link=>[link.hreflang,link.href]));
      row.title = doc.title || null;
      row.description = doc.querySelector('meta[name=description]')?.content || null;
      row.h1 = doc.querySelector('main h1, h1')?.textContent.trim() || null;
      row.schema = [...new Set([...doc.querySelectorAll('script[type="application/ld+json"]')].flatMap(node=>{
        try {
          const data = JSON.parse(node.textContent);
          return (data['@graph'] || [data]).flatMap(value => value['@type'] || []);
        } catch { return ['INVALID_JSON']; }
      }))];
      const content = doc.querySelector('main')?.textContent.trim().replace(/\s+/g,' ');
      row.mainContentHash = content ? createHash('sha256').update(content).digest('hex') : null;
      row.links = [...new Set([...doc.querySelectorAll('a[href]')].map(a=>inScope(a.getAttribute('href'),url))
        .filter(href=>href && href!==url && !/\.(?:jpg|jpeg|webp|png|svg|css|js|json|mp4|pdf|xml|txt)$/i.test(new URL(href).pathname)))];
    } finally { page.window.close(); }
  } catch (error) { row.error = error.name; }
}

const robots = await get(host+'/robots.txt');
const robotsText = await robots.text();
const declared = [...robotsText.matchAll(/^Sitemap:\s*(\S+)/gim)].map(match=>inScope(match[1])).filter(Boolean);
for (const url of new Set([...declared, host+'/sitemap.xml'])) await sitemap(url);
const redirectFile = await readFile(new URL('../frontend/public/_redirects',import.meta.url),'utf8');
const entries = ['/', '/fr/', '/en/', '/zh/'];
const probes = ['/fr/proprietes/?transaction=rent','/fr/proprietes/?transaction=sale','/fr/proprietes/?q=Montreal',
  '/fr/proprietes/999999999/','/fr/proprietes','/fr/ressources/','/en/resources/','/zh/resources/',
  '/fr/ressources/faq/','/en/resources/faq/','/zh/resources/faq/'];
const legacy = redirectFile.split(/\r?\n/).flatMap(line => line.trim().startsWith('/') ? [line.trim().split(/\s+/)[0]] : []);
const remaining = new Set([...entries,...probes,...legacy].map(value=>inScope(value)).concat([...sitemapMembership.keys()]));
while (remaining.size && records.size < limit) {
  const batch = [...remaining].slice(0,Math.min(5,limit-records.size));
  for (const url of batch) remaining.delete(url);
  await Promise.all(batch.map(inspect));
  for (const url of batch) {
    const row = records.get(url);
    for (const target of [...row.links,inScope(row.location||'',url),inScope(row.canonical||'',url),...Object.values(row.hreflang||{}).map(link=>inScope(link))]) {
      if (target && !records.has(target)) remaining.add(target);
    }
  }
}

for (const row of records.values()) {
  for (const target of row.links) records.get(target)?.incomingLinks.push(row.url);
}
const walk = entries.map(value=>inScope(value)).filter(value=>records.has(value));
for (const url of walk) records.get(url).depth = 0;
for (const url of walk) {
  const source = records.get(url);
  const next = source.httpStatus === 200 ? source.links : source.location ? [inScope(source.location,url)] : [];
  for (const target of next) {
    const row = records.get(target);
    if (!row || row.depth !== null) continue;
    row.depth = source.depth+1;
    walk.push(target);
  }
}
const hashes = new Map();
for (const row of records.values()) {
  if (row.httpStatus!==200 || !row.mainContentHash) continue;
  const members = hashes.get(row.mainContentHash) || [];
  members.push(row.url);
  hashes.set(row.mainContentHash,members);
}
for (const row of records.values()) {
  row.duplicateContentUrls = (hashes.get(row.mainContentHash) || []).filter(value=>value!==row.url);
  row.indexable = row.httpStatus===200 && !/\b(noindex|none)\b/i.test([row.robots,row.xRobotsTag].join(' ')) &&
    (row.canonical===row.url || host!==production && row.canonical===production+new URL(row.url).pathname);
  if (row.httpStatus>=300 && row.httpStatus<400) row.action = 'Redirected; confirm destination';
  else if (row.httpStatus===404 || row.httpStatus===410) row.action = row.incomingLinks.length ? 'Fix internal links or restore with evidence' : 'Retain missing status unless an equivalent page exists';
  else if (row.httpStatus!==200) row.action = 'Investigate response';
  else if (row.indexable && row.h1 && row.depth!==null && row.title && row.description) row.action = 'Eligible; monitor';
  else if (row.indexable && row.depth===null) row.action = 'Investigate internal discovery';
  else if (row.indexable) row.action = 'Improve missing metadata or static content';
  else if (/\b(noindex|none)\b/i.test([row.robots,row.xRobotsTag].join(' '))) row.action = 'Excluded; compare with route policy';
  else row.action = 'Review alternate canonical or missing canonical';
}
const rows = [...records.values()].sort((a,b)=>a.url.localeCompare(b.url));
const stats = Object.fromEntries([...new Set(rows.map(row=>row.action))].map(action=>[action,rows.filter(row=>row.action===action).length]));
const report = {collectedAt:new Date().toISOString(),host,robotsStatus:robots.status,robots:robotsText,
  sitemapChecks,uncrawled:[...remaining],dataLimits:'Search Console metrics and Google-selected canonicals were not observed by this HTTP crawl.',stats,rows};
await mkdir(output,{recursive:true});
await writeFile(join(output,'inventory.json'),JSON.stringify(report,null,2)+'\n');
const notes = ['# Search crawl baseline','','Collected '+report.collectedAt+' from '+host+'.',
  '', rows.length+' URLs checked. '+remaining.size+' queued URLs remain.','',...Object.entries(stats).map(([action,count])=>'- '+count+' · '+action),
  '',report.dataLimits,'','## URL inventory','',
  '| Path | Status | In sitemap | Depth | Action |','|---|---:|---:|---:|---|',
  ...rows.map(row=>'| `'+(row.url.slice(host.length)).replaceAll('|','%7C')+'` | '+(row.httpStatus??'Unknown')+' | '+row.sitemap.length+' | '+(row.depth??'Unknown')+' | '+row.action+' |')];
await writeFile(join(output,'audit.md'),notes.join('\n')+'\n');
console.log(JSON.stringify({checked:rows.length,remaining:remaining.size,stats,sitemaps:sitemapChecks},null,2));
