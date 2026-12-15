import {readFile} from 'node:fs/promises';
const {clusters,weights}=JSON.parse(await readFile(new URL('../docs/seo/opportunities.json',import.meta.url),'utf8'));
const ranked=clusters.map(cluster=>{
  const factors=Object.entries(cluster.factors).filter(([,value])=>value!==null);
  const weight=factors.reduce((total,[key])=>total+weights[key],0);
  const weighted=factors.reduce((total,[key,score])=>total+weights[key]*score,0);
  return {id:cluster.id,score:Math.round(weighted/(5*weight)*1000)/10,evidenceWeightPercent:weight,target:cluster.target};
}).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
console.log(JSON.stringify(ranked,null,2));
