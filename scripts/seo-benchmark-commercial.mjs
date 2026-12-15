import assert from 'node:assert/strict';
import {mkdtemp,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {basename,dirname,join,resolve} from 'node:path';
import {writeCommercialPages} from '../frontend/scripts/commercial-pages.mjs';
import {commercialPlan} from '../frontend/scripts/commercial-plan.mjs';
import {seoLanguages} from '../frontend/src/lib/seo-policy.mjs';

const languageEditions=(slug,number)=>Object.fromEntries(seoLanguages.map(language=>[language,{
  slug,title:`Synthetic scale test heading ${language} ${number}`,
  intro:`Synthetic scale test metadata ${language} ${number}`,
  sections:[['Synthetic test section',`First generated test paragraph ${number}`],['Synthetic test validation',`Second generated test paragraph ${number}`]],
}]));
const samplePages=Array.from({length:79},(_,index)=>({
  id:'fixture-'+index,intent:'fixture-intent-'+index,sector:'restaurant',kind:index%3===0?'collection':'guide',related:['commercial-hub'],
  ...(index%3===0?{inventory:{selection:'restaurants',minimum:1}}:{}),
  sources:['purchase'],updated:'2026-12-15',review:'editorial-ready',editions:languageEditions('fixture-'+index,index),
}));
const pages=[{id:'commercial-hub',intent:'fixture-hub',sector:'all',kind:'hub',related:samplePages.map(page=>page.id),
  sources:['purchase'],updated:'2026-12-15',review:'editorial-ready',editions:languageEditions('','hub')},...samplePages];
const items=Array.from({length:5000},(_,index)=>({real:true,type:index%10===0?'business':'house',reference:String(900000+index),
  transaction:'sale',features:[{key:'Genre de commerce',value:{fr:index%20===0?'Restaurant':'Dépanneur'}}]}));
const output=await mkdtemp(join(tmpdir(),'commercial-render-benchmark-'));
const template='<html lang="fr"><head><title>Fixture</title><meta name="description" content="Fixture" /><link rel="canonical" href="https://maisonavendreqc.ca/" /></head><body><div id="root"></div></body></html>';
try{
  const start=performance.now();
  const result=commercialPlan(items,[],pages);
  const planned=performance.now();
  const rendered=await writeCommercialPages({output,template,items,resources:[],existingPaths:[],pages,reportFile:null,
    navMarkup:()=>'<nav></nav>',footerMarkup:()=>'<footer></footer>',
    previewCards:(lang,entries)=>entries.map(entry=>`<a href="/${lang}/proprietes/${entry.reference}/">Fixture</a>`).join('')});
  const finished=performance.now();
  assert.equal(result.size,80);
  assert.equal(rendered.length,240);
  const report={scope:'Synthetic fixture outside the website. Measures validation, inventory matching, SEO markup, sitemap and file writes. Shared navigation, footer and property-card functions are stubbed.',
    pageConcepts:result.size,localizedUrls:rendered.length,catalogueRows:items.length,
    validationMs:Math.round(planned-start),renderAndWriteMs:Math.round(finished-planned)};
  if(process.argv[2])await writeFile(resolve(process.argv[2]),JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report));
}finally{
  assert.equal(dirname(resolve(output)),resolve(tmpdir()));
  assert(basename(output).startsWith('commercial-render-benchmark-'));
  await rm(output,{recursive:true,force:true});
}
