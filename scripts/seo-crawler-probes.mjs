import {writeFile} from 'node:fs/promises';
import {productionOrigin as origin} from '../frontend/src/lib/seo-policy.mjs';

const agents={
  ordinary:'Mozilla/5.0 (compatible; Website HTTP Audit)',
  googlebot:'Googlebot',
  bingbot:'bingbot',
  openaiSearch:'OAI-SearchBot',
  perplexitySearch:'PerplexityBot',
  trainingComparison:'GPTBot',
};
const paths=['/robots.txt','/fr/','/en/proprietes/hotels-motels/','/zh/proprietes/garderies/'];
const rows=[];
for(const path of paths){
  for(const [name,agent] of Object.entries(agents)){
    try{
      const response=await fetch(origin+path,{headers:{'user-agent':agent,'accept-encoding':'identity'},redirect:'manual',signal:AbortSignal.timeout(8000)});
      const body=await response.text();
      rows.push({path,userAgentLabel:name,status:response.status,cloudflareChallenge:response.headers.get('cf-mitigated')==='challenge',
        robotsTag:response.headers.get('x-robots-tag'),hasPrimaryHtml:/<main\b[\s\S]*?<h1[\s>]/i.test(body),
        ...(path==='/robots.txt'?{robots:body.slice(0,2500)}:{})});
    }catch(error){rows.push({path,userAgentLabel:name,error:error.name});}
  }
}
await writeFile(new URL('../docs/seo/crawler-probes.json',import.meta.url),JSON.stringify({
  observedAt:new Date().toISOString(),method:'Unauthenticated production HTTP from one client. Labels vary the User-Agent header only; requests do not originate from provider crawler networks.',rows,
},null,2)+'\n');
console.log(JSON.stringify({requests:rows.length,http200:rows.filter(row=>row.status===200).length}));
