import {readFile,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';

const [directory,output='docs/seo/performance-verification.json']=process.argv.slice(2);
if(!directory)throw Error('Usage: node scripts/seo-performance-report.mjs lighthouse-directory [report.json]');
const routeNames=['home','category','property','resources','article','sell'];
const metricKeys={
  lcpMs:'largest-contentful-paint',
  tbtMs:'total-blocking-time',
  cls:'cumulative-layout-shift',
  serverResponseMs:'server-response-time',
};
const round=(value,digits=0)=>Number.isFinite(value)?Number(value.toFixed(digits)):null;
const sum=(records,key)=>records.reduce((total,record)=>total+(record[key]??0),0);
const rows=[];
let profile;

async function readSample(label,route,index){
  const file='lh-'+label+'-'+route+'-'+index+'.json';
  const result=JSON.parse(await readFile(join(resolve(directory),file),'utf8'));
  const {audits,configSettings}=result;
  profile??={version:result.lighthouseVersion,formFactor:configSettings.formFactor,
    throttlingMethod:configSettings.throttlingMethod,throttling:configSettings.throttling,screenEmulation:configSettings.screenEmulation};
  const url=new URL(result.requestedUrl);
  const breakdown=audits['lcp-breakdown-insight']?.details?.items??[];
  const phases=breakdown.find(item=>item.type==='table')?.items??[];
  const terminal=breakdown.find(item=>item.type==='node');
  const metrics=audits.metrics.details.items[0];
  const requests=audits['network-requests'].details.items;
  return {file,route:url.pathname+url.hash,score:round(result.categories.performance.score*100),
    ...Object.fromEntries(Object.entries(metricKeys).map(([key,audit])=>[key,round(audits[audit]?.numericValue,key==='cls'?4:0)])),
    observedLcpMs:round(metrics.observedLargestContentfulPaint),
    lcpElement:terminal?.selector??null,
    lcpPhasesMs:Object.fromEntries(phases.map(phase=>[phase.subpart,round(phase.duration)])),
    requestCount:requests.length,totalTransferBytes:sum(requests,'transferSize'),
    localScriptTransferBytes:sum(requests.filter(request=>request.resourceType==='Script'&&request.url.startsWith(url.origin+'/')),'transferSize'),
    imageTransferBytes:sum(requests.filter(request=>request.resourceType==='Image'),'transferSize')};
}

for(const route of routeNames){
  const baseline=await Promise.all([1,2].map(index=>readSample('before',route,index)));
  const after=await Promise.all([1,2].map(index=>readSample('after',route,index)));
  const final=route==='resources'?await Promise.all([1,2].map(index=>readSample('final',route,index))):after;
  rows.push({route,baseline,after,final});
}
await writeFile(resolve(output),JSON.stringify({
  method:'Local production bundles. Two cold mobile Lighthouse navigation runs per route and build, plus two final Resources samples. The baseline precedes the audit follow-up. Simulated results and observed trace timings are recorded separately.',
  limitations:['Local server timing does not represent production edge timing.',
    'There are no field INP or p75 values in this report. Total Blocking Time is a lab metric.',
    'The seller form opens on a URL fragment. Lighthouse measures the homepage shell and the form transition together.'],
  profile,routes:rows,
},null,2)+'\n');
