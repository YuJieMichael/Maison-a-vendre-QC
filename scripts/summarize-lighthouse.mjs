import {readFile} from 'node:fs/promises';
import {join} from 'node:path';

const pages=['home','catalogue','detail','article','commercial','calculator','form'];
const folder=process.argv[2];
if(!folder)throw Error('Usage: node scripts/summarize-lighthouse.mjs <directory with three JSON reports per page>');
const median=values=>[...values].sort((a,b)=>a-b)[1];
const audit=(report,id)=>report.audits[id]?.numericValue;
const score=(report,id)=>Math.round(report.categories[id].score*100);
const measure=report=>({
  performance:score(report,'performance'),
  accessibility:score(report,'accessibility'),
  bestPractices:score(report,'best-practices'),
  seo:score(report,'seo'),
  lcpMs:audit(report,'largest-contentful-paint'),
  tbtMs:audit(report,'total-blocking-time'),
  cls:audit(report,'cumulative-layout-shift'),
  transferredBytes:audit(report,'total-byte-weight')
});
const result=[];
let settings;
for(const page of pages){
  const runs=await Promise.all([1,2,3].map(async index=>JSON.parse(await readFile(join(folder,page+'-'+index+'.json'),'utf8'))));
  const urls=new Set(runs.map(report=>report.requestedUrl));
  if(urls.size!==1)throw Error('Non-comparable URLs for '+page);
  for(const report of runs){
    const config=report.configSettings;
    if(config?.formFactor!=='mobile'||report.runtimeError)throw Error('A valid mobile report is required for '+page);
    const comparable=JSON.stringify({version:report.lighthouseVersion,formFactor:config.formFactor,throttlingMethod:config.throttlingMethod,throttling:config.throttling,screenEmulation:config.screenEmulation});
    if(settings&&settings!==comparable)throw Error('Different Lighthouse configurations detected');
    settings=comparable;
  }
  const observations=runs.map(measure),values={};
  for(const key of Object.keys(observations[0])){
    const numbers=observations.map(observation=>observation[key]);
    if(numbers.some(value=>!Number.isFinite(value)))throw Error('Missing '+key+' in '+page);
    values[key]=median(numbers);
  }
  result.push({page,url:[...urls][0],runs:3,...values,targetsMet:{
    performance:values.performance===100,accessibility:values.accessibility===100,bestPractices:values.bestPractices===100,
    seo:page==='form'?null:values.seo===100,lcp:values.lcpMs<1800,tbt:values.tbtMs<100,cls:values.cls<0.05
  }});
}
console.log(JSON.stringify({method:JSON.parse(settings),fieldInp:'Requires real-user field data; Lighthouse cannot establish INP.',pages:result},null,2));
