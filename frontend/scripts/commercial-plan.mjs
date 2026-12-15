import {commercialCollections} from '../src/commercial-collections.ts';
import {commercialAcquisitionGuides} from '../src/commercial-acquisition-guides.ts';
import {commercialSellerGuides} from '../src/commercial-seller-guides.ts';
import {commercialSources} from '../src/commercial-content-types.ts';
import {commercialPath} from '../src/commercial-routes.ts';
import {seoLanguages} from '../src/lib/seo-policy.mjs';

export const commercialPages = [...commercialCollections,...commercialAcquisitionGuides,...commercialSellerGuides];
const text = value => typeof value==='string'&&value.trim().length>0;
const validSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const normalized = value => value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const validDate = value => /^\d{4}-\d\d-\d\d$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;

const regionCities = new Set(['sainte-adele','saint-sauveur','mont-tremblant']);
const restaurantTypes = new Set(['restaurant','restauration rapide','restauration','cafe','cafe restaurant','pizzeria','bistro','casse croute']);
const identifier = value => value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
const terms = (item,key) => item.features?.find(feature=>feature.key===key)?.value.fr
  ?.split(/[,;]+/).map(value=>identifier(value).replace(/-/g,' ')).filter(Boolean)??[];

export function commercialSelection(selection,items){
  const matches={
    hotels:item=>item.type==='hotel-motel'&&terms(item,'Genre de commerce').includes('hotel'),
    motels:item=>item.type==='hotel-motel'&&terms(item,'Genre de commerce').includes('motel'),
    restaurants:item=>item.type==='business'&&terms(item,'Genre de commerce').some(value=>restaurantTypes.has(value)),
    'laurentides-lodging':item=>item.type==='hotel-motel'&&regionCities.has(identifier(item.city||'')),
    'commercial-land':item=>item.type==='land'&&terms(item,'Zonage').includes('commercial'),
  };
  if(!matches[selection])throw Error('Unknown commercial selection: '+selection);
  return items.filter(item=>item.real===true&&!item.confidential&&['sale','sale-rent'].includes(item.transaction)&&matches[selection](item));
}

export function commercialPlan(items,resources,pages=commercialPages,{existingPaths=[],today=new Date().toISOString().slice(0,10)}={}){
  const intents=new Set(), ids=new Set(), paths=new Set(existingPaths),titles=new Set(),descriptions=new Set();
  const paragraphs=new Map(seoLanguages.map(language=>[language,new Set()]));
  const resourceSlugs=new Set(resources.map(resource=>resource.slug));
  const plan=new Map();
  const selections=new Map();
  for(const page of pages){
    const intent=normalized(page.intent);
    if(!validSlug.test(page.id)||ids.has(page.id)||!intent||intents.has(intent))throw Error('Duplicate or invalid commercial page '+page.id);
    ids.add(page.id);intents.add(intent);
    if(!validDate(page.updated)||page.updated>today||!page.sources.length||page.sources.some(source=>!Object.hasOwn(commercialSources,source))||
        page.resources?.some(slug=>!resourceSlugs.has(slug)))throw Error('Unverified sourced date or reference on '+page.id);
    if(page.kind==='collection'&&(!page.inventory||!Number.isSafeInteger(page.inventory.minimum)||
        page.inventory.minimum<(page.geography?3:1)))throw Error('Missing commercial inventory policy on '+page.id);
    const selectionId=page.inventory?.selection;
    if(selectionId&&!selections.has(selectionId))selections.set(selectionId,commercialSelection(selectionId,items));
    const selection=selectionId?selections.get(selectionId):null;
    const indexable=page.review==='editorial-ready'&&(!selection||selection.length>=page.inventory.minimum);
    const alternates={};
    for(const language of seoLanguages){
      const edition=page.editions[language];
      const slugAllowed=edition&&(page.kind==='hub'?edition.slug==='':validSlug.test(edition.slug));
      if(!slugAllowed||!text(edition.title)||!text(edition.intro)||edition.sections.length<2||
          edition.sections.some(([heading,body,checks])=>!text(heading)||!text(body)||checks?.some(check=>!text(check)))){
        throw Error('Incomplete commercial localization '+page.id+'/'+language);
      }
      const pathname=commercialPath(language,edition.slug);
      const title=normalized(edition.title), description=normalized(edition.intro);
      const used=paragraphs.get(language);
      const copy=edition.sections.map(section=>normalized(section[1]));
      if(paths.has(pathname)||titles.has(title)||descriptions.has(description)||copy.some(paragraph=>used.has(paragraph))){
        throw Error('Duplicate commercial pathname, metadata or content '+pathname);
      }
      for(const paragraph of copy)used.add(paragraph);
      paths.add(pathname);titles.add(title);descriptions.add(description);
      alternates[language]=pathname;
    }
    alternates['x-default']=alternates.fr;
    plan.set(page.id,{page,selection,indexable,alternates});
  }
  const hub=plan.get('commercial-hub');
  if(hub?.page.kind!=='hub'||!hub.indexable)throw Error('Missing approved commercial hub with the existing FAQ inbound link');
  for(const {page} of plan.values()){
    if(new Set(page.related).size!==page.related.length||page.related.some(id=>id===page.id||!plan.has(id))){
      throw Error('Invalid commercial related page on '+page.id);
    }
  }
  const reachable=new Set(['commercial-hub']);
  const queue=['commercial-hub'];
  for(const id of queue){
    for(const target of plan.get(id).page.related){
      if(plan.get(target).indexable&&!reachable.has(target)){reachable.add(target);queue.push(target);}
    }
  }
  for(const [id,{indexable}] of plan)if(indexable&&!reachable.has(id))throw Error('No crawlable route from the FAQ to '+id);
  return plan;
}
