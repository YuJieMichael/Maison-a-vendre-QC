import {readFile,writeFile} from 'node:fs/promises';
const docs=new URL('../docs/seo/',import.meta.url);
const sources={
  owner:'https://duproprio.com/fr-ca/vendre/tarifs',
  platform:'https://maisonavendreqc.ca/fr/',
  gov:'https://www.quebec.ca/habitation-territoire/achat-vente',
  rent:'https://www.mcgill.ca/getready/files/getready/renting_in_montreal_november_2026_1.pdf',
  tal:'https://www.tal.gouv.qc.ca/fr/signature-d-un-bail/',
  residential:'https://www.realtor.ca/qc/longueuil/single-family-homes-for-sale',
  brossard:'https://www.realtor.ca/qc/brossard/maison-a-vendre',
  land:'https://www.centris.ca/fr/terrain~a-vendre',
  daycare:'https://sellingmtl.com/fr/garderies/',
  daycaregov:'https://www.quebec.ca/famille-et-soutien-aux-personnes/enfance/garderies-et-services-de-garde',
  commercial:'https://pmml.ca/',
  business:'https://www.centris.ca/fr/commerce~a-vendre',
  chinese:'https://www.iu91.com/content/Index/cid/12?province=QC',
  hotel:'https://entreprisesavendre.quebec/entreprises/categories/motel',
  association:'https://www.hotelleriequebec.com/',
};
const seen=new Set();
const records=(await readFile(new URL('keyword-intents.tsv',docs),'utf8')).trim().split(/\r?\n/).slice(1)
  .flatMap(line=>{
    const [cluster,intent,value,action,target,entries,en,fr,zh]=line.split('\t');
    return Object.entries({en,fr,zh}).flatMap(([locale,phrases])=>phrases.split('|').flatMap(phrase=>{
      const keyword=phrase.trim(), unique=locale+':'+keyword.normalize('NFC').toLowerCase();
      if(seen.has(unique))return [];
      seen.add(unique);
      let targetUrl=target.replace('{lang}',locale);
      if(locale==='fr')targetUrl=targetUrl.replace('/fr/resources/','/fr/ressources/');
      return [{keyword,locale,market:'Québec',cluster,intent,businessValue:Number(value),targetUrl,action,
        evidence:'Observed source topic or result class; candidate wording and demand unverified',
        resultExamples:entries.split(',').map(id=>{if(!sources[id])throw Error('Unknown source '+id);return sources[id];}),
        competition:'Presence of competing or reference pages only',monthlyVolume:null,cpc:null,keywordDifficulty:null,currentPosition:null}];
    }));
  }).sort((a,b)=>b.businessValue-a.businessValue||a.cluster.localeCompare(b.cluster)||a.locale.localeCompare(b.locale));
await writeFile(new URL('keyword-candidates.json',docs),JSON.stringify(records,null,2)+'\n');
console.log(JSON.stringify({candidates:records.length,clusters:new Set(records.map(row=>row.cluster)).size,
  byLocale:Object.fromEntries(['en','fr','zh'].map(locale=>[locale,records.filter(row=>row.locale===locale).length]))}));
