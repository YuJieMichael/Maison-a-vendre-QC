import {readFile,writeFile} from 'node:fs/promises';
import {JSDOM} from 'jsdom';
import {seoLanguages,productionOrigin} from '../frontend/src/lib/seo-policy.mjs';

const root=new URL('../frontend/public/ressources/',import.meta.url);
const output=new URL('../docs/seo/editorial-verification.json',import.meta.url);
const index=JSON.parse(await readFile(new URL('index.json',root),'utf8'));
const normalize=text=>text.normalize('NFKC').toLowerCase().replace(/\p{N}+/gu,'0').replace(/[\p{P}\p{Z}]+/gu,' ').trim();
const sensitive=/(?:transfer dut|tax|permit|licen[cs]|regulat|mortgage|legislation|subsid|notari|financing|fiscal|loi\b|permis|droit de mutation|financement|subvention|税|许可|融资|公证|补贴)/iu;
const reported=[];
const profiles=new Map();
const citations=new Map();
for(const item of index)for(const lang of seoLanguages){
  const path=item.slug+'/'+lang+'/';
  const html=await readFile(new URL(path+'index.html',root),'utf8');
  const {window}=new JSDOM(html,{url:productionOrigin+'/ressources/'+path});
  try{
    const article=window.document.querySelector('article.resource-story');
    if(!article)throw Error('Missing article content for '+path);
    const headings=[...article.querySelectorAll('h2')].map(node=>normalize(node.textContent));
    const sources=new Set();
    for(const node of article.querySelectorAll('a[href^="https:"]')){
      const url=new URL(node.href);
      if(url.origin===productionOrigin)continue;
      url.hash='';
      sources.add(url.href);
    }
    for(const source of sources){
      const citedBy=citations.get(source)||[];
      citedBy.push('/ressources/'+path);
      citations.set(source,citedBy);
    }
    const sourceHosts=[...new Set([...sources].map(source=>new URL(source).hostname))].sort();
    const opening=[...article.querySelectorAll('header p, :scope > p')].slice(0,3).map(node=>normalize(node.textContent));
    const words=lang==='zh'?[...article.textContent.matchAll(/\p{Script=Han}/gu)].length:article.textContent.match(/\p{L}+/gu)?.length||0;
    const row={path:'/ressources/'+path,lang,title:item.editions[lang].title,sourceHosts,headings:headings.length,
      textUnits:words,unit:lang==='zh'?'Han characters':'word tokens',
      sensitivityReviewRecommended:sensitive.test(article.textContent),
      illustrativeAmounts:/\b(?:ficti(?:f|fs|ve|ves|tious)|illustrative|hypothèses|hypothetical)\b|虚构|示例|假设/iu.test(article.textContent),
      sharedTemplateHeadings:0,sharedOpeningPassages:0};
    const group=profiles.get(lang)||[];
    group.push({row,headings:new Set(headings),opening:new Set(opening.filter(text=>text.length>55))});
    profiles.set(lang,group);
    reported.push(row);
  }finally{window.close();}
}
for(const group of profiles.values())for(const profile of group){
  const others=group.filter(other=>other!==profile);
  profile.row.sharedTemplateHeadings=[...profile.headings].filter(value=>others.filter(other=>other.headings.has(value)).length>=3).length;
  profile.row.sharedOpeningPassages=[...profile.opening].filter(value=>others.some(other=>other.opening.has(value))).length;
}
const counts={editions:reported.length,topics:index.length,
  noExternalSourceLinks:reported.filter(row=>!row.sourceHosts.length).length,
  sensitivePassageFlags:reported.filter(row=>row.sensitivityReviewRecommended).length,
  repeatedHeadingPatterns:reported.filter(row=>row.sharedTemplateHeadings>=3).length,
  repeatedOpeningPassages:reported.filter(row=>row.sharedOpeningPassages>0).length};
const sourceAvailability=[];
if(process.argv.includes('--check-citations')){
  const entries=[...citations].sort(([a],[b])=>a.localeCompare(b));
  for(let offset=0;offset<entries.length;offset+=6){
    sourceAvailability.push(...await Promise.all(entries.slice(offset,offset+6).map(async([url,citedBy])=>{
      try{
        const response=await fetch(url,{signal:AbortSignal.timeout(12000)});
        await response.body?.cancel();
        return {url,citedBy,status:response.status,finalUrl:response.url};
      }catch(error){
        return {url,citedBy,status:null,error:error.name};
      }
    })));
  }
}
await writeFile(output,JSON.stringify({counts,
  method:'Static corpus scan. Reused headings, sources and sensitivity flags are triage signals. Optional citation probes verify public HTTP availability only. Review source applicability, dates, translations and factual claims independently.',
  citationProbeAt:sourceAvailability.length?new Date().toISOString():null,sourceAvailability,reported},null,2)+'\n');
console.log(JSON.stringify(counts));
