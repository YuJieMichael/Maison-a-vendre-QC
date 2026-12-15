import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {productionOrigin} from '../frontend/src/lib/seo-policy.mjs';

const [input,output,bucket,previewReport]=process.argv.slice(2);
if(!input||!output||!bucket)throw Error('Usage: node scripts/seo-reconcile-gsc.mjs private-export.csv private-result.json bucket-label [preview-http-report.json]');
const raw=(await readFile(resolve(input),'utf8')).replace(/^\uFEFF/,'');
const separator=raw.split(/\r?\n/)[0].includes(';')?';':',';
const rows=[];
let frame=[],value='',quoted=false;
for(let index=0;index<raw.length;index++){
  const char=raw[index];
  if(char==='"'){
    if(quoted&&raw[index+1]==='"'){value+='"';index++;}else quoted=!quoted;
  }else if(!quoted&&(char===separator||char==='\n')){
    frame.push(value.replace(/\r$/,''));value='';
    if(char==='\n'){rows.push(frame);frame=[];}
  }else value+=char;
}
if(quoted)throw Error('Unterminated quoted CSV field');
if(frame.length||value)rows.push([...frame,value.replace(/\r$/,'')]);
const header=rows.shift()||[];
const urlIndex=header.findIndex(column=>/^\s*(url|page|pages|top pages|pages principales)\s*$/i.test(column));
if(urlIndex<0)throw Error('Expected the issue Examples/Table CSV with a URL or Page column');
const baseline=JSON.parse(await readFile(new URL('../docs/seo/production-baseline/inventory.json',import.meta.url),'utf8'));
const reportFile=previewReport?resolve(previewReport):new URL('../docs/seo/http-verification.json',import.meta.url);
const preview=JSON.parse(await readFile(reportFile,'utf8'));
const knownLive=new Map(baseline.rows.map(row=>[row.url,row]));
const knownPreview=new Map(preview.rows.map(row=>[productionOrigin+row.path,row]));
const findings=[];
let skipped=0;
for(const row of rows){
  let url;
  try{url=new URL(row[urlIndex]?.trim());}catch{skipped++;continue;}
  if(url.origin!==productionOrigin){skipped++;continue;}
  const live=knownLive.get(url.href), verified=knownPreview.get(url.href);
  findings.push({url:url.href,bucket,liveStatusAtBaseline:live?.httpStatus??null,liveCanonicalAtBaseline:live?.canonical??null,
    previewStatus:verified?.status??null,previewCanonical:verified?.canonical?.[0]??null,
    disposition:live&&verified?'Compare issue examples with live URL Inspection after deployment':
      'Needs fresh public HTTP classification and authorized URL Inspection'});
}
await writeFile(resolve(output),JSON.stringify({bucket,total:findings.length,skipped,findings},null,2)+'\n',{mode:0o600});
