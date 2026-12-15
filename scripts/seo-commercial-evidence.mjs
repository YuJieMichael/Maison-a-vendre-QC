import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadEnv} from '../frontend/node_modules/vite/dist/node/index.js';
import {productionOrigin,seoLanguages} from '../frontend/src/lib/seo-policy.mjs';
import {readCatalogueSnapshot} from '../frontend/src/lib/public-catalogue-request.mjs';
import {commercialSelection} from '../frontend/scripts/commercial-plan.mjs';
import {citySlug} from '../frontend/src/seo.ts';

const root=fileURLToPath(new URL('../',import.meta.url));
const output=join(root,'docs/seo/commercial');
const [manifestFile,httpFile]=process.argv.slice(2);
if(!manifestFile||!httpFile)throw Error('Provide the build manifest and independent HTTP verification JSON.');
const manifest=JSON.parse(await readFile(resolve(manifestFile),'utf8'));
const http=JSON.parse(await readFile(resolve(httpFile),'utf8'));
const prior=JSON.parse(await readFile(join(root,'docs/seo/keyword-candidates.json'),'utf8'));
const tsv=(await readFile(join(output,'keyword-topics.tsv'),'utf8')).trim().split(/\r?\n/);
const columns=tsv.shift().split('\t');
const topics=tsv.map(line=>{
  const row=line.split('\t');
  if(row.length!==columns.length)throw Error('Incomplete commercial research row: '+row[0]);
  return Object.fromEntries(columns.map((column,index)=>[column,row[index]]));
});

const references={
  lodging:['https://entreprisesavendre.quebec/entreprises/categories/motel','https://www.iu91.com/content/Index/cid/12?province=QC',
    'https://www.quebec.ca/tourisme-loisirs-sport/hebergement-touristique/enregistrement'],
  restaurants:['https://entreprisesavendre.quebec/entreprises/categories/restaurant','https://entreprisesavendre.quebec/entreprises/montreal/restaurants',
    'https://www.iu91.com/content/Index/cid/12?province=QC','https://www.quebec.ca/entreprises-et-travailleurs-autonomes/industries/industrie-bioalimentaire/permis-alimentaires/permis-restauration-vente-detail'],
  daycare:['https://sellingmtl.com/fr/garderies/','https://entreprisesavendre.quebec/entreprises/regions/montreal',
    'https://www.quebec.ca/famille-et-soutien-aux-personnes/enfance/garderies-et-services-de-garde/reseau/developpement-reseau/ouverture-service-de-garde'],
  other:['https://www.centris.ca/fr/commerce~a-vendre','https://pmml.ca/','https://www.bdc.ca/en/articles-tools/start-buy-business/buy-business/buying-business-conducting-due-diligence'],
};
function evidenceFor(sector){
  if(['Hotels','Motels','Hospitality'].includes(sector))return references.lodging;
  if(['Restaurants','Cafés'].includes(sector))return references.restaurants;
  return sector==='Daycares'?references.daycare:references.other;
}
const probePaths=new Map(http.rows.map(row=>[row.path,row]));
const canonical=new Map(manifest.rows.map(row=>[row.id+'/'+row.language,row.path]));
function resolveDestination(language,key){
  if(key.startsWith('defer:'))return null;
  if(key==='existing:commercial-filter')return '/'+language+'/proprietes/?type=commercial&transaction=sale';
  if(key==='existing:plex-filter')return '/'+language+'/proprietes/?type=plex&transaction=sale';
  if(key.startsWith('existing:'))return '/'+language+'/proprietes/'+key.slice(9)+'/';
  const path=canonical.get(key+'/'+language);
  if(!path)throw Error('Missing commercial target '+key+'/'+language);
  return path;
}
const editorial={
  'business-buy':'existing:entreprises','business-diligence':'business-records','business-seller':'selling-commercial',
  'commercial-buy':'existing:commercial-filter','daycare-buy':'existing:garderies','daycare-diligence':'daycare-acquisition',
  'daycare-seller':'daycare-seller','hotel-buy':'hotels-for-sale','hotel-diligence':'hotel-acquisition',
  'hotel-seller':'selling-hospitality','commercial-cost':'restaurant-premises','commercial-rent':'defer:rental-stock',
  'land-access':'commercial-land','land-servicing':'commercial-land','plex-buy':'existing:plex-filter','plex-seller':'selling-commercial',
};
const candidates=new Map();
const observedDate=http.observedAt?.slice(0,10)||'2026-12-15';
function add({keyword,language,sector,market,cluster,intent,destination,refs}){
  const key=language+'/'+keyword.normalize('NFKC').trim().toLowerCase();
  if(candidates.has(key))return;
  const path=resolveDestination(language,destination);
  const landing=manifest.rows.find(row=>row.path===path);
  const filtered=path?.includes('?')??false;
  candidates.set(key,{keyword,language,sector,market,cluster,intent,commercialIntent:intent==='transaction'||intent==='seller'?'high':'supporting',
    priority:intent==='transaction'&&path&&!filtered?'high':intent==='seller'&&path?'high':path?'medium':'research',
    rankingFeasibility:path&&!filtered?'Candidate supported by available coverage. Rankings unmeasured.':'Demand, competition and eligibility require more evidence.',
    conversionPotential:intent==='transaction'||intent==='seller'?'direct listing or enquiry intent':'assisted acquisition decision',
    targetUrl:filtered?null:path&&productionOrigin+path,functionalDestination:filtered?productionOrigin+path:null,
    existingCoverage:landing?'new preview landing':path?filtered?'functional filter, intentionally noindex':'existing canonical category':'uncovered',
    inventoryRequirement:destination.startsWith('defer:')?'Verify the relevant subtype, public fields and geographic inventory on an approved schedule.':
      landing?.inventoryCount!=null?'Use current verified published sale listings only.':'Use supported category or standalone original guidance.',
    contentRequirement:destination.includes('review')?'Qualified review before publication.':path?'Keep this intent consolidated with the mapped destination.':'Find differentiated content and confirm inventory before proposing a page.',
    monthlyVolume:null,cpc:null,keywordDifficulty:null,currentPosition:null,
    referencePages:refs,observedDate,evidence:'Public topic and competitor evidence. Individual phrasing and search demand remain unverified.'});
}
for(const row of topics)for(const language of seoLanguages)add({keyword:row[language],language,sector:row.sector,market:row.market,
  cluster:row.cluster,intent:row.intent,destination:row.destination,refs:evidenceFor(row.sector)});
for(const row of prior)if(Object.hasOwn(editorial,row.cluster)){
  let destination=editorial[row.cluster];
  if(row.cluster==='hotel-buy'&&/motel|汽车旅馆/i.test(row.keyword))destination='motels-for-sale';
  if(row.cluster==='hotel-buy'&&/hotels and motels|hôtels et motels|酒店与汽车旅馆|酒店及汽车旅馆/i.test(row.keyword))destination='existing:hotels-motels';
  if(['land-access','land-servicing'].includes(row.cluster)&&!/commercial|商业/i.test(row.keyword))continue;
  if(row.cluster==='commercial-cost')continue;
  add({keyword:row.keyword,language:row.locale,sector:row.cluster.split('-')[0],market:row.market,
    cluster:row.cluster,intent:row.intent,destination,refs:row.resultExamples});
}

const records=manifest.rows.map(row=>{
  const proof=probePaths.get(row.path);
  return {...row,indexing:'unknown',httpStatus:proof?.status??null,
    canonicalStatus:proof?.canonical?.[0]===row.canonical?'verified':'unverified',
    hreflangStatus:proof?.alternates?.length===4?'verified':row.technicallyIndexable?'unverified':'excluded',
    internalLinkStatus:proof?.discoveredFromSite?'verified':'excluded',
    schema:proof?.schema??[],pageQuality:'Original localized content and explicit inventory/source policy. Specialist sign-off still required before expanding into definitive legal, licence or investment claims.'};
});
for(const [id,sector,slug] of [['existing-lodging','hotel-motel','hotels-motels'],['existing-daycares','daycare','garderies'],['existing-businesses','business','entreprises']]){
  for(const language of seoLanguages){
    const path='/'+language+'/proprietes/'+slug+'/', proof=probePaths.get(path);
    records.push({id,category:sector,kind:'existing collection',language,path,canonical:productionOrigin+path,
      intent:'browse-'+sector,inventoryCount:null,review:'existing localized category',publication:'live category and verified preview',
      indexing:'unknown',httpStatus:proof?.status,technicallyIndexable:proof?.indexable,sitemap:proof?.sitemap,
      internalLinkStatus:proof?.discoveredFromSite?'verified':'unverified',
      canonicalStatus:proof?.canonical?.[0]===productionOrigin+path?'verified':'unverified',
      hreflangStatus:proof?.alternates?.length===4?'verified':'unverified',schema:proof?.schema??[]});
  }
}
const totals={commercialConcepts:new Set(records.map(row=>row.id)).size,localizedCommercialUrls:records.length,
  newCommercialUrls:manifest.rows.length,eligibleCommercialUrls:records.filter(row=>row.technicallyIndexable).length,
  excludedCommercialUrls:records.filter(row=>!row.technicallyIndexable).length,websiteEligibleUrls:http.eligible,
  googleIndexedVerified:null,unpublishedResearchConcepts:topics.filter(row=>row.destination.startsWith('defer:')).length};
const env=loadEnv('production',join(root,'frontend'),'');
const rows=await readCatalogueSnapshot(env.VITE_SUPABASE_URL,env.VITE_SUPABASE_PUBLISHABLE_KEY);
const inventory=rows.map(row=>({...row.property,real:true})).filter(item=>!item.confidential&&['sale','sale-rent'].includes(item.transaction));
const markets=['Montréal','Québec','Laval','Brossard','Longueuil','Gatineau','Sherbrooke','Trois-Rivières','Lévis','Terrebonne',
  'Saint-Jean-sur-Richelieu','Drummondville','Granby','Saint-Hyacinthe','Saguenay','Boucherville','Saint-Lambert','Candiac','La Prairie'];
const city=(items,name)=>items.filter(item=>citySlug(item.city)===citySlug(name));
const marketsGroups={
  Laurentides:items=>items.filter(item=>['sainte-adele','saint-sauveur','mont-tremblant'].includes(citySlug(item.city))),
  'South Shore':items=>items.filter(item=>['brossard','longueuil','sainte-catherine','boucherville','saint-lambert','candiac','la-prairie'].includes(citySlug(item.city))),
};
const counters={
  Hospitality:items=>items.filter(item=>item.type==='hotel-motel').length,
  Restaurants:items=>commercialSelection('restaurants',items).length,
  Daycares:items=>items.filter(item=>item.type==='daycare').length,
  'Commercial land':items=>commercialSelection('commercial-land',items).length,
  'Commercial real estate':items=>items.filter(item=>item.type==='commercial').length,
  Businesses:items=>items.filter(item=>item.type==='business').length,
  'Income property':()=>null,
};
const geographic=[];
for(const market of [...markets,...Object.keys(marketsGroups),'Montérégie','North Shore','Lanaudière','Estrie','Outaouais','Charlevoix']){
  const observed=markets.includes(market)||Object.hasOwn(marketsGroups,market);
  const direct=marketsGroups[market]?.(inventory)??city(inventory,market);
  for(const [sector,count] of Object.entries(counters)){
    const eligible=market==='Laurentides'&&sector==='Hospitality';
    geographic.push({market,sector,inventoryCount:observed?count(direct):null,inventoryBasis:marketsGroups[market]?'Selected reviewed municipalities, inspect count as a lower bound.':'Public location from active sale listing. Region-wide counts require verified boundaries.',
      verifiedDemand:null,competitorPages:evidenceFor(sector),intent:'local acquisition',
      localDifferentiation:eligible?'Verified municipal subset, local access and operating-season checklist.':'Substantive local guidance and evidence needed before release.',
      disposition:eligible?'Implemented with inventory gate':'Research only'});
  }
}
const flagshipIds=['commercial-hub','hotels-for-sale','motels-for-sale','restaurants-for-sale','hotel-acquisition','restaurant-acquisition','daycare-acquisition','restaurant-margin','business-records'];
const flagship=records.filter(row=>flagshipIds.includes(row.id)&&row.technicallyIndexable).map(row=>({...row,
  audience:row.category==='restaurant'?'Restaurant associations, food-service trade publishers and local business press':
    row.category==='daycare'?'Québec childcare organizations and business resource editors':
    row.category==='hotel-motel'?'Hospitality associations, lodging publications and tourism business editors':
    'Québec business directories, local associations and multilingual commercial property publishers',
  suggestedAnchor:probePaths.get(row.path)?.heading,priority:flagshipIds.indexOf(row.id)+1,productionStatus:'candidate, verify HTTP 200 after authorized deployment'}))
  .sort((a,b)=>a.priority-b.priority||seoLanguages.indexOf(a.language)-seoLanguages.indexOf(b.language));
await mkdir(dirname(join(output,'inventory.json')),{recursive:true});
for(const [file,value] of Object.entries({'inventory.json':{totals,records},'keywords.json':[...candidates.values()],
  'geographic-opportunities.json':geographic,'backlink-targets.json':flagship})){
  await writeFile(join(output,file),JSON.stringify(value,null,2)+'\n');
}
console.log(JSON.stringify({...totals,keywordCandidates:candidates.size,geoRows:geographic.length,backlinkCandidates:flagship.length}));
