import {readFile,readdir,writeFile,mkdir} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {dirname,resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {JSDOM} from 'jsdom';
import {productionOrigin as origin} from '../frontend/src/lib/seo-policy.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const dist=resolve(process.env.SEO_BUILD_DIR||join(root,'dist'));
const tools=resolve(process.env.SEO_TOOLS_DIR||root);
const output=resolve(process.argv[2]||join(root,'docs/seo/http-verification.json'));
const {Miniflare,convertV4MiniflareOptions}=createRequire(join(tools,'package.json'))('miniflare');
const config=JSON.parse(await readFile(join(root,'wrangler.jsonc'),'utf8'));
const {directory,binding,run_worker_first,...assetConfig}=config.assets;
const modules=await Promise.all([config.main,'frontend/src/lib/seo-policy.mjs','frontend/src/lib/public-catalogue-request.mjs'].map(async path=>({
  type:'ESModule',path:join(root,path),contents:await readFile(join(root,path),'utf8'),
})));
const options={host:'127.0.0.1',workers:[{name:config.name,modules,modulesRoot:root,
  compatibilityDate:config.compatibility_date,assets:{directory:dist,binding,run_worker_first,assetConfig}}]};
const miniflare=new Miniflare(convertV4MiniflareOptions?convertV4MiniflareOptions(options):options);
const worker=await miniflare.getWorker(config.name);
const request=(url,options={})=>worker.fetch(url,{redirect:'manual',...options});
const parseXml=async(path,selector)=>{
  const response=await request(origin+path);
  if(response.status!==200)throw Error(path+' returned '+response.status+' '+(await response.text()).slice(0,1200));
  const dom=new JSDOM(await response.text(),{contentType:'text/xml'});
  try{return [...dom.window.document.querySelectorAll(selector)].map(node=>node.textContent);}finally{dom.window.close();}
};

const eligible=(robots)=>!/\b(?:noindex|none)\b/i.test(robots);
const scans=new Map(), findings=[];
const report={environment:'Local Cloudflare workerd, Worker routes and actual static assets',findings,rows:[],probes:[]};
function check(pass,path,rule){if(!pass)findings.push({path,rule});}

async function candidatePaths(dir=dist,pathname='/'){
  const current=await readdir(dir,{withFileTypes:true});
  const nested=await Promise.all(current.filter(item=>item.isDirectory()&&
    (pathname!=='/'||['en','fr','zh','ressources'].includes(item.name)))
    .map(item=>candidatePaths(join(dir,item.name),pathname+item.name+'/')));
  return [...(pathname!=='/'&&current.some(item=>item.isFile()&&item.name==='index.html')?[pathname]:[]),...nested.flat()];
}

async function scan(pathname,sitemap){
  const url=origin+pathname;
  const response=await request(url);
  const html=await response.text();
  const dom=new JSDOM(html,{url});
  const doc=dom.window.document;
  try{
    const canonical=[...doc.querySelectorAll('link[rel=canonical]')].map(node=>node.href);
    const robots=[...doc.querySelectorAll('meta[name=robots]')].map(node=>node.content).concat(response.headers.get('x-robots-tag')||'').join(' ');
    const links=[...doc.querySelectorAll('a[href]')].flatMap(node=>{
      try{const link=new URL(node.href);return link.origin===origin&&!link.search?[link.pathname]:[];}catch{return [];}
    });
    const alternates=[...doc.querySelectorAll('link[hreflang]')].map(node=>[node.hreflang,node.href]);
    const main=doc.querySelector('main');
    const schema=[];
    const graphs=[];
    for(const node of doc.querySelectorAll('script[type="application/ld+json"]')){
      try {
        const parsed=JSON.parse(node.textContent);
        for(const entry of parsed['@graph']||[parsed]){
          graphs.push(entry);
          schema.push(entry['@type']);
        }
      } catch { check(false,pathname,'Invalid JSON-LD'); }
    }
    const row={path:pathname,status:response.status,indexable:eligible(robots),canonical,alternates,
      title:doc.title,description:doc.querySelector('meta[name=description]')?.content,
      heading:main?.querySelector('h1')?.textContent.trim(),language:doc.documentElement.lang,
      schema,sitemap:sitemap.has(url),links:[...new Set(links)]};
    scans.set(pathname,row);
    check(response.status===200,pathname,'Canonical route must return HTTP 200');
    check(row.indexable===row.sitemap,pathname,'HTML/HTTP indexability differs from sitemap');
    if(!row.indexable)return;
    check(canonical.length===1&&canonical[0]===url,pathname,'Expected one self canonical');
    check(!!row.title&&!!row.description&&!!row.heading&&main?.querySelectorAll('h1').length===1&&
      !main.hasAttribute('hidden')&&main.textContent.trim().length>=45,pathname,'Missing usable primary content or metadata');
    check(alternates.length===4&&new Set(alternates.map(([lang])=>lang)).size===4,pathname,'Missing localized alternates');
    check(['fr','en','zh-Hans'].includes(row.language),pathname,'Unexpected HTML language');
    if(/\/proprietes\/\d+\/$/.test(pathname)){
      const listing=graphs.find(entry=>entry['@type']==='RealEstateListing');
      check(listing?.identifier===pathname.split('/').at(-2)&&listing?.url===url,pathname,'Listing schema identity mismatch');
      if(listing?.offers)check(listing.offers.price>0&&listing.offers.priceCurrency==='CAD',pathname,'Invalid offer fields');
      check(!/"(?:reviewAddress|streetAddress|email|telephone|photo_paths|video_path|senderEmail)"/i.test(JSON.stringify(listing)),
        pathname,'Unexpected address, private field or media in listing JSON-LD');
      if(doc.querySelector('.static-property-withheld')||doc.querySelector('.property-media-illustration')){
        check(!listing?.image&&!listing?.geo,pathname,'Illustrated or confidential detail exposes image or coordinates in JSON-LD');
      }
    }
    check(!/\/storage\/v1\/object\/sign\/|\bsb_secret_|\bservice_role\b/i.test(html),pathname,'Unexpected signed asset or private server key marker');
  }finally{dom.window.close();}
}

try{
  const children=await parseXml('/sitemap-index.xml','sitemap > loc');
  const published=[];
  for(const url of children){
    check(new URL(url).origin===origin,url,'Sitemap child is on the wrong host');
    published.push(...await parseXml(new URL(url).pathname,'url > loc'));
  }
  const sitemap=new Set(published);
  check(sitemap.size===published.length,'/sitemap-index.xml','Duplicate sitemap entries');
  const candidates=[...new Set([...(await candidatePaths()),...published.map(url=>new URL(url).pathname)])];
  for(let start=0;start<candidates.length;start+=6)await Promise.all(candidates.slice(start,start+6).map(path=>scan(path,sitemap)));
  const visited=new Set(['/en/','/fr/','/zh/']);
  for(const path of visited)for(const href of scans.get(path)?.links||[])if(scans.has(href))visited.add(href);
  const titles=new Set(),descriptions=new Set();
  for(const row of scans.values()){
    if(row.indexable){
      check(visited.has(row.path),row.path,'No static HTML discovery path from the site');
      check(!titles.has(row.title)&&!descriptions.has(row.description),row.path,'Duplicate title or description');
      titles.add(row.title);descriptions.add(row.description);
      const group=JSON.stringify([...row.alternates].sort());
      for(const [lang,link] of row.alternates){
        const other=scans.get(new URL(link).pathname);
        check(new URL(link).origin===origin&&other?.indexable&&JSON.stringify([...other.alternates].sort())===group,row.path,'Nonreciprocal or ineligible hreflang');
        const expected={'en-CA':'en','fr-CA':'fr','zh-Hans':'zh-Hans','x-default':'fr'}[lang];
        check(expected===other?.language,row.path,'Unexpected hreflang destination language');
      }
    }
    const {links,...fields}=row;
    report.rows.push({...fields,discoveredFromSite:visited.has(row.path),outboundPageLinks:links.length});
  }
  for(const [host,path,status,indexable] of [
    [origin,'/fr/proprietes/?transaction=rent',200,false],
    [origin,'/fr/proprietes/?utm_source=verification',200,true],
    [origin,'/fr/proprietes/999999999/',404,false],
    [origin,'/fr/commercial/destination-inexistante/',404,false],
    [origin,'/fr/administration/inexistante/',404,false],
    ['https://test.workers.dev','/fr/',200,false],
    ['https://test.workers.dev','/fr/commercial/',200,false],
    ['https://test.workers.dev','/robots.txt',200,false],
    ['https://www.maisonavendreqc.ca','/fr/?utm_source=verification',301,true],
  ]){
    const response=await request(host+path);
    const body=await response.text();
    const robots=response.headers.get('x-robots-tag')||'';
    check(response.status===status&&eligible(robots)===indexable,path,'Unexpected HTTP probe response');
    if(path.includes('transaction=rent'))check(
      /name="robots" content="noindex,follow"/.test(body)&&!body.includes('rel="canonical"')&&!body.includes('hreflang='),
      path,'Worker HTML rewriting did not remove conflicting discovery signals');
    if(host.includes('workers.dev')&&path==='/robots.txt')check(!body.includes('Sitemap:'),path,'Preview advertises a sitemap');
    report.probes.push({host,path,status:response.status,robots});
  }
  const robotsResponse=await request(origin+'/robots.txt');const robots=await robotsResponse.text();
  check(robotsResponse.status===200&&robots.includes('Sitemap: '+origin+'/sitemap-index.xml')&&
    /^User-agent: \*\r?\nAllow: \//m.test(robots),'/robots.txt','Expected public production robots');
  report.eligible=report.rows.filter(row=>row.indexable).length;
  report.checked=report.rows.length;
  report.rows.sort((a,b)=>a.path.localeCompare(b.path));
  await mkdir(dirname(output),{recursive:true});
  await writeFile(output,JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({checked:report.checked,eligible:report.eligible,findings:findings.length}));
  if(findings.length){console.error(findings.slice(0,15));process.exitCode=1;}
}finally{await miniflare.dispose();}
