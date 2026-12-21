import {BusinessInformation,NdaRequestLink} from './business-information';
import {commercialSummaryCopy,commercialSummaryRows,daycareTransactionFacts} from './commercial-summary';
import {commercialIntakeCopy} from './commercial-listing-copy';
import {PropertyGallery} from './property-gallery';
import {PropertyCard} from './listing-card';
import {homeRentalCopy,isRental} from './home-lifestyle';
import {listingCardContent,listingCardMedia,listingIllustration,listingIllustrationLabel,listingPhotoWithheld} from './listing-card-data';
import {ShareProperty} from './property-share';
import {PropertyTour,type PropertyTourControls} from './property-tour';
import {virtualTour} from './lib/virtual-tour';
import {PropertyModels} from './property-models';
import {listingModels} from './generated-listing-models';
import {motelExample} from './property-model-example-data';
import {CatalogueSkeleton,catalogueFeedback} from './catalogue-loading';
import {PropertyContact,ViewingLink} from './property-contact';
import {propertyActionCopy} from './property-actions';
import {roomCount} from './property-feature-groups';
import {SaveProperty,usePropertyLibrary,rememberProperty,clearRecent} from './property-library';
import {CategoryGuide} from "./category-guide";
import {hotelGuestRooms,propertyPlace} from './seo';
import {origin, cataloguePath, catalogueHref, propertyPath, updateSeo, categoryCopy, categoryPath, propertyHeading, homePath, cityCopy, cityName, citySlug, validCitySlug, type CityPage, type SeoCategory} from "./seo";
import {relatedListings} from './listing-navigation';
import {SmartSearch} from './smart-search-panel';
import {DecisionCard} from './decision-card';
import {trackEngagement,trackPropertyView} from './lib/traffic-metrics';
import {queuePropertyQuestions,takeSearchIntent} from './lib/discovery-handoff';
import {replaceCatalogueLocation} from './lib/public-navigation';
import {PropertyLocation,propertyMapLinks} from './property-location';
import {PropertyOverview} from './property-overview-section';
import {PropertyDetails,PropertyDocumentRequest,PropertyHighlights} from './property-details';
import {CommutePanel,commuteCopy} from './commute-panel';
import {commuteRadiusKm,withinCommute,type Anchor} from './lib/commute';
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Bath, BedDouble, Blocks, Building, Building2, CarFront, ChevronRight, ExternalLink, GalleryHorizontalEnd, Hotel, House, LandPlot, LayoutGrid, List, Map as MapIcon, MapPin, MessageSquareText, Rotate3D, Search, SlidersHorizontal, Square, Trees, X } from "lucide-react";
import type { Language } from "./seller-copy";
import { listingsCopy } from "./listings-copy";
import { defaultFilters, filterQuery, invalidPriceRange, listingSearchPrice, listings, readFilters, selectListings, type Filters, type Listing, type PropertyType } from "./listings-data";
import "./listings.css";
import "./property-browsing.css";
import "./property-detail.css";
import "./property-motion.css";
import "./mobile-property-grid.css";
import './commercial-listing.css';
import { publicationCopy } from "./publication-copy";
import { usePublicListings, publicListingsEnabled } from "./lib/public-listings";
import {PriceRange} from './price-range';
import {AmenityToggles,QuickAmenityFilters,amenityFilterCopy} from './quick-amenity-filters';
import {PropertyCompare,compareCopy,compareLimit,type CompareRow} from './property-compare';
import { selectablePropertyTypes as propertyTypes, daycareLabels } from './property-categories';
import { freeListingCopy } from './free-listing-copy';

import {DemoNotice,listingPrice,locale,money,number} from './listing-shared';
export {FeaturedProperties,HomeListingBackdrop} from './home-listings';

function transactionLabel(item:Listing,lang:Language){
  return {fr:{sale:'À vendre',rent:'À louer','sale-rent':'À vendre / À louer'},en:{sale:'For sale',rent:'For rent','sale-rent':'For sale / For rent'},zh:{sale:'出售',rent:'出租','sale-rent':'出售／出租'}}[lang][item.transaction||'sale'];
}
function CatalogueLoadError({lang,retry}:{lang:Language;retry:()=>void}) {
  const label={fr:'Réessayer',en:'Try again',zh:'重试'}[lang];
  return <div className="catalogue-load-error">
    <p role="alert">{publicationCopy[lang].actionError}</p>
    <button type="button" className="catalogue-cta" onClick={retry}>{label}</button>
  </div>;
}
function PropertyMetrics({item,lang}:{item:Listing;lang:Language}){
  const c=listingsCopy[lang];
  const rooms=hotelGuestRooms(lang,item);
  const capacity=item.type==='daycare'?daycareTransactionFacts(item,lang).capacity:'';
  const totalRooms=item.type==='hotel-motel'?null:roomCount(item.features,lang);
  const area=item.type==='land'?item.lotArea:item.area;
  const roomLabel={fr:'pièces',en:'rooms',zh:'间房'}[lang];
  const text={fr:{beds:'ch.',baths:'s. de bain',parking:'places',outdoor:'Extérieur'},en:{beds:'beds',baths:'baths',parking:'spaces',outdoor:'Outdoor'},zh:{beds:'卧室',baths:'浴室',parking:'车位',outdoor:'户外空间'}}[lang];
  const parkingCount=typeof item.parkingSpaces==='number'&&Number.isFinite(item.parkingSpaces)&&item.parkingSpaces>0?item.parkingSpaces:null;
  const parkingUnit=parkingCount===1?({fr:'place',en:'space',zh:'车位'}[lang]):text.parking;
  return <div className="property-metrics">
    {rooms&&<span><Hotel aria-hidden="true"/><span className="property-summary">{rooms.summary}</span></span>}
    {capacity&&<span><Building2 aria-hidden="true"/><strong>{capacity}</strong><small>{commercialSummaryCopy[lang].capacity}</small></span>}
    {item.beds!==null&&<span title={c.beds}><BedDouble aria-hidden="true"/><strong>{item.beds}</strong><small>{text.beds}</small></span>}
    {item.baths!==null&&<span title={c.baths}><Bath aria-hidden="true"/><strong>{item.baths}</strong><small>{text.baths}</small></span>}
    {!!area&&<span title={item.type==='land'?({fr:'Terrain',en:'Lot area',zh:'土地面积'}[lang]):c.livingArea}><Square aria-hidden="true"/><strong>{number(area,lang)}</strong><small>{c.sqft}</small></span>}
    {totalRooms&&<span><LayoutGrid aria-hidden="true"/><strong>{totalRooms}</strong><small>{roomLabel}</small></span>}
    {(parkingCount!==null||item.parking!=null)&&<span title={c.parking}><CarFront aria-hidden="true"/><strong>{parkingCount!==null?number(parkingCount,lang):item.parking?c.yes:c.no}</strong>{parkingCount!==null&&<small>{parkingUnit}</small>}</span>}
    {item.outdoor!==null&&<span title={c.outdoor}><Trees aria-hidden="true"/><small>{text.outdoor}</small><strong>{item.outdoor?c.yes:c.no}</strong></span>}
    {item.streetParking&&<span><CarFront aria-hidden="true"/><small>{publicationCopy[lang].streetParking}</small></span>}
  </div>;
}

const CatalogueMap=lazy(()=>import('./catalogue-map'));
const SwipeDeck=lazy(()=>import('./swipe-deck'));
const mapCopy={
  fr:{map:'Vue carte',loading:'Chargement de la carte…',missing:(n:number)=>`${n} ${n===1?'annonce n’a':'annonces n’ont'} pas d’emplacement publié et n’${n===1?'apparaît':'apparaissent'} pas sur la carte.`,list:'Voir la liste'},
  en:{map:'Map view',loading:'Loading map…',missing:(n:number)=>`${n} ${n===1?'listing has':'listings have'} no published location and ${n===1?'is':'are'} not on the map.`,list:'Show the list'},
  zh:{map:'地图视图',loading:'正在加载地图…',missing:(n:number)=>`${n} 套房源未公开位置，未在地图上显示。`,list:'查看列表'},
};
/** Listings on a map, using only locations the property page would also show. */
const swipeLabel={fr:'Mode glisser',en:'Swipe mode',zh:'滑动模式'};
function MapView({items,lang,query}:{items:Listing[];lang:Language;query:string}){
  const m=mapCopy[lang],cc=commuteCopy[lang];
  const [anchor,setAnchor]=useState<Anchor|null>(null),[minutes,setMinutes]=useState(30),[picking,setPicking]=useState(false);
  const located=items.filter(item=>item.coordinates&&item.source?.locationStatus!=='unverified'&&Number.isFinite(item.coordinates.latitude)&&Number.isFinite(item.coordinates.longitude));
  const rentalSearch=new URLSearchParams(query).get('transaction')==='rent';
  const points=located.map(item=>{
    const card=listingCardContent(item,lang,rentalSearch);
    const media=listingCardMedia(item);
    return {id:item.id,latitude:item.coordinates!.latitude,longitude:item.coordinates!.longitude,
      price:card.price,suffix:card.suffix,title:card.title,city:card.city,disclosure:card.disclosure,
      href:`${propertyPath(lang,item.reference||item.id)}${query}`,
      image:media==='photo'||media==='illustration'?listingIllustration(item)??item.image:undefined,approximate:item.source?.locationStatus==='approximate'};
  });
  const reachable=anchor?withinCommute(points,anchor,minutes):null;
  const shown=useMemo(()=>reachable?reachable.map(entry=>entry.point):points,[reachable?.map(entry=>entry.point.id).join(),points.map(point=>point.id).join(),lang,query]);
  const missing=items.length-located.length;
  const km=(value:number)=>new Intl.NumberFormat(lang==='zh'?'zh-CN':`${lang}-CA`,{maximumFractionDigits:value<10?1:0}).format(value);
  return <section className="map-view">
    <CommutePanel lang={lang} anchor={anchor} minutes={minutes} picking={picking} onPicking={setPicking} onAnchor={setAnchor} onMinutes={setMinutes}/>
    <Suspense fallback={<div className="catalogue-map" role="status">{m.loading}</div>}><CatalogueMap points={shown} lang={lang} anchor={anchor} radiusKm={anchor?commuteRadiusKm(minutes):0} picking={picking} onPick={point=>{setAnchor(point);setPicking(false);}}/></Suspense>
    {reachable&&<><p className="commute-count" role="status">{cc.count(reachable.length,minutes)}</p>
      {!!reachable.length&&<ol className="commute-results">{reachable.map(entry=><li key={entry.point.id}><a href={entry.point.href}><span>{entry.point.title}</span><span>{cc.away(km(entry.km),entry.minutes)}</span></a></li>)}</ol>}</>}
    {missing>0&&<p className="map-missing">{m.missing(missing)}</p>}
  </section>;
}

/** Published facts only; a missing value is shown as a dash rather than guessed. */
function compareRows(items:Listing[],lang:Language):CompareRow[]{
  const c=listingsCopy[lang];
  const dash='–';
  const area=(value:number|null|undefined)=>typeof value==='number'&&value>0?`${number(value,lang)} ${c.sqft}`:dash;
  const count=(value:number|null|undefined)=>typeof value==='number'&&value>=0?String(value):dash;
  const rows:CompareRow[]=[
    [c.price,items.map(item=>listingPrice(item,lang))],
    [{fr:'Transaction',en:'Listing',zh:'交易类型'}[lang],items.map(item=>transactionLabel(item,lang))],
    [c.type,items.map(item=>c.types[item.type])],
    [c.location,items.map(item=>item.city||dash)],
    [c.livingArea,items.map(item=>area(item.area))],
    [{fr:'Superficie du terrain',en:'Lot area',zh:'土地面积'}[lang],items.map(item=>area(item.lotArea))],
  ];
  if(items.some(item=>['house','condo','plex'].includes(item.type)))rows.push([c.beds,items.map(item=>['house','condo','plex'].includes(item.type)?count(item.beds):dash)],[c.baths,items.map(item=>['house','condo','plex'].includes(item.type)?count(item.baths):dash)]);
  if(items.some(item=>item.type==='hotel-motel'))rows.push([{fr:'Chambres d’hébergement',en:'Guest rooms',zh:'客房'}[lang],items.map(item=>hotelGuestRooms(lang,item)?.value||dash)]);
  if(items.some(item=>item.type==='daycare'))rows.push([daycareLabels[lang].title,items.map(item=>item.type==='daycare'&&item.daycareSubsidy?daycareLabels[lang][item.daycareSubsidy]:dash)]);
  rows.push([c.mode,items.map(item=>item.mode==='owner'?c.owner:c.broker)],[c.reference,items.map(item=>item.reference||dash)]);
  return rows;
}

export function ListingsPage({ lang, hash, handoffReady=true, metricsReady=false, loadingPreview }: { lang: Language; hash: string; handoffReady?:boolean; metricsReady?:boolean; loadingPreview?:React.ReactNode }) {
  const library=usePropertyLibrary();
  const readCollection=()=>{const value=new URLSearchParams(hash.split('?')[1]||'').get('collection');return value==='saved'||value==='recent'?value:'all';};
  const [collection,setCollection]=useState<string>(readCollection);
  useEffect(()=>setCollection(readCollection()),[hash]);
  const libraryCopy={fr:{all:'Toutes',saved:'Favoris',recent:'Historique',note:'Conservé dans ce navigateur. Seules les annonces encore disponibles sont affichées.',clear:'Effacer l’historique',empty:'Aucune propriété dans cette sélection',help:'Enregistrez une propriété avec le cœur ou retrouvez ici les annonces consultées. Les filtres ci-dessus restent actifs.',browse:'Voir toutes les annonces'},en:{all:'All listings',saved:'Saved',recent:'Viewed',note:'Stored in this browser. Only currently available listings are shown.',clear:'Clear history',empty:'No properties in this selection',help:'Save a property with the heart or find the listings you viewed here. The filters above still apply.',browse:'Browse all properties'},zh:{all:'全部房源',saved:'我的收藏',recent:'最近浏览',note:'保存在当前浏览器中，仅显示仍然有效的房源。',clear:'清除浏览记录',empty:'此选项中暂无房源',help:'点击爱心收藏房源，或在这里找回浏览过的房源。上方筛选条件仍然有效。',browse:'浏览全部房源'}}[lang];
  const live = usePublicListings();
  const catalogueItems = publicListingsEnabled ? live.items : listings;
  const pub = publicationCopy[lang];
  const c = listingsCopy[lang];
  const [filters, setFilters] = useState<Filters>(() => readFilters(hash));
  const [appliedFilters,setAppliedFilters]=useState<Filters>(()=>readFilters(hash));
  const [expanded, setExpanded] = useState(false);
  const [view, setView] = useState<"grid" | "list" | "map" | "swipe">("grid");
  const [compared,setCompared]=useState<string[]>([]);
  const propertyTour=useRef<PropertyTourControls>(null);
  const [comparing,setComparing]=useState(false);
  const [initialSentence,setInitialSentence]=useState('');
  const [initialType,setInitialType]=useState<PropertyType|undefined>(undefined);
  const [initialTransaction,setInitialTransaction]=useState<Filters['transaction']>();
  const handoffRead=useRef(false);
  useEffect(()=>{
    if(handoffReady&&!handoffRead.current){handoffRead.current=true;const sentence=takeSearchIntent();setInitialSentence(sentence);if(sentence){const requested=readFilters(hash);setInitialType(requested.type||undefined);setInitialTransaction(requested.transaction);}}
  },[handoffReady]);
  const heading = useRef<HTMLHeadingElement>(null);
  const resultsHeading=useRef<HTMLDivElement>(null);
  const detailId = hash.startsWith("#propriete/") ? hash.slice("#propriete/".length).split("?")[0] : null;
  useEffect(()=>{
    const item=catalogueItems.find(item=>item.id===detailId||item.reference===detailId);
    if(item)rememberProperty(item.reference||item.id);
  },[detailId,catalogueItems]);
  useEffect(()=>{
    if(!metricsReady||!detailId)return;
    const item=catalogueItems.find(item=>item.id===detailId||item.reference===detailId);
    if(item?.real&&item.reference)void trackPropertyView(item.reference);
  },[detailId,catalogueItems,metricsReady]);
  // Filters the page applied itself come back through the hash; keep the
  // fields as typed so a debounced search never rewrites text mid-entry.
  const lastApplied=useRef<string|null>(null);
  const pendingApply=useRef<number|undefined>(undefined);
  useEffect(()=>()=>window.clearTimeout(pendingApply.current),[]);
  useEffect(() => {
    const next=readFilters(hash);
    setAppliedFilters(next);
    // Navigation elsewhere cancels a search the visitor was still typing.
    if(filterQuery(next)!==lastApplied.current){window.clearTimeout(pendingApply.current);setFilters(next);}
    lastApplied.current=null;
  }, [hash]);
  const [filtersOpen,setFiltersOpen]=useState(false);
  const filterSidebar=useRef<HTMLElement>(null);
  function toggleFilters(){
    setFiltersOpen(!filtersOpen);
    if(filtersOpen)return;

    // Opening the inline panel releases sticky positioning. Keep it on-screen.
    requestAnimationFrame(()=>{
      const sidebar=filterSidebar.current;
      const header=document.querySelector('.public-site-header');
      if(sidebar&&header&&sidebar.getBoundingClientRect().top<header.getBoundingClientRect().bottom){
        sidebar.scrollIntoView({block:'start',behavior:'instant'});
      }
    });
  }

  function showFilteredResults(){
    setFiltersOpen(false);
    requestAnimationFrame(()=>{
      resultsHeading.current?.focus({preventScroll:true});
      resultsHeading.current?.scrollIntoView({block:'start',behavior:'instant'});
    });
  }
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [detailId]);

  useEffect(() => {
    if (detailId) {
      const item=catalogueItems.find(item=>item.id===detailId || item.reference===detailId);
      if (!live.error&&(!live.loading||item)) updateSeo(lang,hash,item,!item);
    }
  },[lang,hash,detailId,catalogueItems,live.loading,live.error]);
  // A city page (/proprietes/ville/{slug}/) shows that city's listings under its own heading.
  const ville=(()=>{const value=new URLSearchParams(hash.split('?')[1]||'').get('ville')||'';return validCitySlug(value)?value:'';})();
  const cityItems=ville?catalogueItems.filter(item=>citySlug(item.city)===ville):[];
  const cityInfo:CityPage|undefined=cityItems.length?{slug:ville,name:cityName(cityItems[0].city),count:cityItems.length,types:[...new Set(cityItems.map(item=>item.type))]}:undefined;
  const guide=cityInfo&&!appliedFilters.type?cityCopy(lang,cityInfo):categoryCopy(lang,appliedFilters.type);
  useEffect(()=>{if(ville&&!detailId)updateSeo(lang,hash,undefined,false,cityInfo);},[lang,hash,ville,cityInfo?.count,detailId]);

  function collectionQuery(next:Filters,value=collection){const params=new URLSearchParams(filterQuery(next).replace(/^\?/,''));if(value==='saved'||value==='recent')params.set('collection',value);if(ville)params.set('ville',ville);return params.size?'?'+params.toString():'';}
  function chooseCollection(value:string){setCollection(value);replaceCatalogueLocation(catalogueHref(lang,collectionQuery(appliedFilters,value)));}
  function applyFilters(next:Filters){
    window.clearTimeout(pendingApply.current);
    setAppliedFilters(next);
    lastApplied.current=filterQuery(next);
    replaceCatalogueLocation(catalogueHref(lang,collectionQuery(next)));
    // Filtering keeps the visitor's scroll position and current input focus.
  }
  // Results follow the filters as they change: choices apply at once, typed
  // text and prices after a short pause.
  function change(patch: Partial<Filters>,immediate=false) {
    const next = { ...filters, ...patch };
    if(next.type !== 'daycare')next.daycareSubsidy='';
    setFilters(next);
    window.clearTimeout(pendingApply.current);
    if(invalidPriceRange(next))return;
    if(immediate)applyFilters(next);
    else pendingApply.current=window.setTimeout(()=>applyFilters(next),400);
  }
  function reset() { change(defaultFilters,true); }
  const query = collectionQuery(appliedFilters);
  const selected = selectListings(catalogueItems, appliedFilters).filter(item=>!ville||citySlug(item.city)===ville);
  const filtered = collection==='saved'?selected.filter(item=>library.saved.includes(item.reference||item.id)):collection==='recent'?selected.filter(item=>library.recent.includes(item.reference||item.id)).sort((a,b)=>library.recent.indexOf(a.reference||a.id)-library.recent.indexOf(b.reference||b.id)):selected;
  const invalid = invalidPriceRange(filters);
  const filterPending=!invalid&&filterQuery(filters)!==filterQuery(appliedFilters);
  const measuredSearch=useRef('');
  useEffect(()=>{
    if(!metricsReady||detailId||live.loading||live.error||filterPending||invalid||collection!=='all')return;
    const search=filterQuery({...appliedFilters,sort:'newest'});
    if(!search){measuredSearch.current='';return;}
    if(measuredSearch.current===search)return;
    measuredSearch.current=search;
    void trackEngagement('site_search','',true);
    if(filtered.length===0)void trackEngagement('search_no_results','',true);
  },[metricsReady,detailId,live.loading,live.error,filterPending,invalid,collection,query,filtered.length]);
  useEffect(()=>{if(metricsReady&&comparing)void trackEngagement('comparison_open');},[metricsReady,comparing]);
  const feedback=catalogueFeedback[lang];
  const active = (Object.keys(defaultFilters) as (keyof Filters)[]).filter(key => key !== "sort" && Boolean(appliedFilters[key]));
  const extraCount = [filters.baths, filters.mode, filters.parking, filters.outdoor].filter(Boolean).length;
  function chip(key: keyof Filters) {
    const value = appliedFilters[key];
    switch (key) {
      case "q": return String(value);
      case "transaction": return appliedFilters.transaction==="rent"?({fr:"À louer",en:"For rent",zh:"出租"}[lang]):({fr:"À vendre",en:"For sale",zh:"出售"}[lang]);
      case "type": return c.types[appliedFilters.type as PropertyType];
      case "daycareSubsidy": return appliedFilters.daycareSubsidy ? daycareLabels[lang][appliedFilters.daycareSubsidy] : "";
      case "min": return `≥ ${money(Number(value), lang)}`;
      case "max": return `≤ ${money(Number(value), lang)}`;
      case "beds": return `${value}${Number(value)>=5?'+':''} ${c.beds}`;
      case "baths": return `${value}+ ${c.baths}`;
      case "mode": return appliedFilters.mode === "owner" ? c.owner : c.broker;
      case "parking": return c.parking;
      case "pool": return amenityFilterCopy[lang].pool;
      case "elevator": return amenityFilterCopy[lang].elevator;
      case "outdoor": return c.outdoor;
      default: return "";
    }
  }
  if (live.loading && loadingPreview) return loadingPreview;
  if (detailId && live.error) return <>{loadingPreview}<div className="catalogue"><div className="catalogue-shell">
    <CatalogueLoadError lang={lang} retry={live.retry}/>
  </div></div></>;
  if (detailId && live.loading && !detailId.startsWith("demo-")) return <div className="catalogue" role="status">{pub.loading}</div>;
  if (detailId) {
    const item = catalogueItems.find(item => item.id === detailId || item.reference === detailId);
    const illustration = item && listingIllustration(item);
    const reference=item?.reference && /^\d+$/.test(item.reference)?item.reference:undefined;
    const mapLinks=item&&!item.confidential?propertyMapLinks(item):null;
    const googleMapHref=mapLinks?.google;
    const appleMapHref=mapLinks?.apple;
    const category=item?categoryCopy(lang,item.type):undefined;
    const rentalDetail=!!(appliedFilters.transaction==='rent'&&item&&isRental(item));
    const title=item?propertyHeading(lang,item):'';
    const transactionSummary=item?.real?commercialSummaryRows(item,lang):[];
    const related=item?relatedListings(item,catalogueItems):[];
    const displayedPrice=item?(listingSearchPrice(item,rentalDetail?'rent':undefined)===null&&item.confidential?propertyActionCopy[lang].confidentialPrice:listingPrice(item,lang,rentalDetail?'rent':undefined)):'';
    const contact=item?.real?{reference:reference||item.id,lang,price:displayedPrice,propertyType:item.type,rental:rentalDetail}:null;
    return <div className="catalogue property-detail"><div className="catalogue-shell">
      <a className="listing-back" href={catalogueHref(lang,query)}><ArrowLeft aria-hidden="true" />{c.back}</a>
      {item ? <>
        {!item.real && <DemoNotice lang={lang} />}
        <nav className="detail-breadcrumb" aria-label={{fr:'Fil d’Ariane',en:'Breadcrumb',zh:'当前位置'}[lang]}><ol><li><a href={cataloguePath(lang)}>{c.all}</a></li>{category&&<li><a href={categoryPath(lang,item.type as SeoCategory)}>{category.title}</a></li>}<li aria-current="page">{propertyPlace(lang,item)}</li></ol></nav>
        {illustration ? <figure className="static-property-media property-media-illustration">
          <img src={illustration} alt={listingIllustrationLabel[lang]} width="1200" height="800" decoding="async"/>
          <figcaption>{listingPhotoWithheld[lang]}</figcaption>
        </figure> : item.confidential?<p className="confidential-detail-media"><Building2 aria-hidden="true"/>{commercialIntakeCopy[lang].withheld}</p>
          : item.real&&listingCardMedia(item)==='missing'?null
          : <PropertyGallery key={item.id} photos={item.real?[item.image,...(item.photos||[])]:[item.image]} title={title} lang={lang} illustration={listingCardMedia(item)==='illustration'} onVideo={item.real&&virtualTour(item.virtualTourUrl)?.provider==='YouTube'?()=>propertyTour.current?.open():undefined}/>}
        <div className="detail-heading"><div><p className="eyebrow">{c.types[item.type]}</p><h1 ref={heading} tabIndex={-1}><span className="listing-sr-only">{c.types[item.type]} · </span>{propertyPlace(lang,item)||title}</h1><p><MapPin aria-hidden="true" />{item.city}, Québec{item.postal?` · ${item.postal}`:""}</p>{!item.source&&!item.confidential&&<nav className="detail-map-links" aria-label={c.mapLinks}><a href={googleMapHref} target="_blank" rel="noopener noreferrer">{c.googleMaps}<ExternalLink aria-hidden="true" /></a><a href={appleMapHref} target="_blank" rel="noopener noreferrer">{c.appleMaps}<ExternalLink aria-hidden="true" /></a><span>{c.mapAreaHint}</span></nav>}</div><div className="detail-price"><span className="detail-transaction">{transactionLabel(item,lang)}</span><span>{rentalDetail||item.transaction==='rent'?({fr:'Loyer mensuel',en:'Monthly rent',zh:'月租金'}[lang]):c.price}</span><strong>{displayedPrice}</strong><NdaRequestLink item={item} lang={lang}/></div></div>
        {item.transaction==="sale-rent"&&rentalDetail&&<p>{({fr:"Également à vendre",en:"Also for sale",zh:"同时出售"}[lang])} · {listingPrice(item,lang)}</p>}{item.transaction==="sale-rent"&&!rentalDetail&&item.rentPrice!=null&&<p>{({fr:"Également à louer",en:"Also for rent",zh:"也可出租"}[lang])} : {money(item.rentPrice!,lang)}{({fr:"/mois",en:"/month",zh:"/月"}[lang])}</p>}
        <div className="property-detail-utility">
        <div className="detail-actions"><SaveProperty id={item.reference||item.id} lang={lang} label/><ShareProperty url={origin+propertyPath(lang,reference||item.id)} title={title} lang={lang}/><a href={cataloguePath(lang)+'?collection=saved'}>{libraryCopy.saved}</a>{!!listingModels(item)?.length&&<button className="property-3d-entry" type="button" onClick={()=>{const fold=document.getElementById('property-models-fold') as HTMLDetailsElement|null;if(fold)fold.open=true;const section=document.getElementById('property-models');section?.scrollIntoView({block:'start',behavior:'instant'});section?.focus({preventScroll:true});}}><Rotate3D aria-hidden="true"/>{{fr:'Voir en 3D',en:'View in 3D',zh:'3D看房'}[lang]}</button>}{contact&&<ViewingLink {...contact} placement="top"/>}</div>
        {reference&&<p className="listing-reference">{c.reference} : {reference}</p>}
        </div>
        <PropertyMetrics item={item} lang={lang}/>
        <PropertyHighlights item={item} lang={lang}/>
        <div className="detail-columns"><div>
          {item.real?<PropertyOverview key={`overview-${item.id}`} item={item} lang={lang}/>:<section className="detail-section"><h2>{c.overview}</h2><p className="publication-description">{item.descriptionTranslations?.[lang]||item.description||c.about[item.type]}</p></section>}
          {!!transactionSummary.length&&<section className="commercial-summary" aria-labelledby="commercial-summary-title">
          <h2 id="commercial-summary-title">{commercialSummaryCopy[lang].title}</h2>
          <dl>{transactionSummary.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        </section>}
        <PropertyTour key={`tour-${item.id}`} url={item.real&&!item.confidential?item.virtualTourUrl:undefined} lang={lang} controls={propertyTour}/>
        {item.video&&<section className="detail-section"><h2>{lang==='fr'?'Vidéo de la propriété':lang==='en'?'Property video':'房屋视频'}</h2><video src={item.video} controls playsInline preload="none" style={{width:'100%',maxHeight:560}}/></section>}
          <PropertyDetails item={item} lang={lang} section="main" facts={[
            [c.type, c.types[item.type]], ...(item.type==='daycare'&&item.daycareSubsidy?[[daycareLabels[lang].title,daycareLabels[lang][item.daycareSubsidy]]]:[]), ... (item.lotArea&&item.type!=='land'?[[({fr:"Superficie du terrain",en:"Lot area",zh:"土地面积"}[lang]),`${number(item.lotArea,lang)} ${c.sqft}`]]:[]), [c.mode, item.mode === "owner" ? c.owner : c.broker], ...(Number.isFinite(Date.parse(item.date))?[[item.real ? ({en:"Published",fr:"Publication",zh:"发布日期"}[lang]) : c.date, new Intl.DateTimeFormat(locale(lang), { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${item.date}T12:00:00Z`))]]:[]),
          ]}/>
          {item.source&&!item.confidential&&<PropertyLocation item={item} lang={lang}/>}
          <PropertyDetails item={item} lang={lang} section="location" facts={[]}/>
          <PropertyDetails item={item} lang={lang} section="inclusions" facts={[]}/>
          <PropertyDocumentRequest item={item} lang={lang}/>
        <details className="decision-card-entry" key={`decision-${lang}-${item.id}`}><summary><span>{{en:'Prepare questions',fr:'Préparer mes questions',zh:'准备咨询问题'}[lang]}</span><ChevronRight aria-hidden="true"/></summary>
          <DecisionCard lang={lang} item={item} initialCriteria={appliedFilters} onAsk={questions=>{
            queuePropertyQuestions(reference||item.id,lang,questions);
            location.hash=`acheter?listing=${encodeURIComponent(reference||item.id)}`;
          }}/>
        </details>
          <BusinessInformation item={item} lang={lang}/>
        </div>
          {contact?<PropertyContact {...contact} placement="sidebar"/>:<aside className="detail-contact"><h2>{c.contactTitle}</h2><p>{c.contactText}</p><a href="#vendre" className="catalogue-cta">{c.contactLink}</a></aside>}
        </div>
        {contact&&<PropertyContact {...contact} placement="mobile"/>}
        {!!listingModels(item)?.length&&<details className="decision-card-entry property-models-fold" id="property-models-fold" key={`models-fold-${item.id}`}><summary><span><Rotate3D aria-hidden="true"/>{{fr:'Modèle 3D schématique · ouvrir au besoin',en:'3D schematic model · open when needed',zh:'3D示意模型 · 需要时展开'}[lang]}</span><ChevronRight aria-hidden="true"/></summary>
        <PropertyModels key={`models-${item.id}`} models={listingModels(item)} lang={lang}/>
        </details>}
        {item.real&&item.reference===motelExample.reference&&item.source?.id===motelExample.sourceId&&<a className="property-model-case-link" href={`${homePath(lang)}#visite-3d`}><Rotate3D aria-hidden="true"/><span>{{en:'Explore the 3D schematic example',fr:'Explorer l’exemple 3D schématique',zh:'体验这套房源的3D示意案例'}[lang]}<small>{{en:'Photo-based models with real listing photos',fr:'Modèles d’après photos et images réelles de l’annonce',zh:'根据照片制作模型，点位打开房源实拍'}[lang]}</small></span><ArrowUpRight aria-hidden="true"/></a>}
        {!!related.length&&<section className="detail-related" data-count={related.length}><h2>{c.nearby}</h2><div className="property-grid">{related.map(other => <PropertyCard key={other.id} item={other} lang={lang} query={query} />)}</div></section>}
        {contact&&<PropertyContact {...contact} placement="final"/>}
      </> : <div className="listing-empty"><House aria-hidden="true" /><h1 ref={heading} tabIndex={-1}>{c.notFound}</h1><a href={catalogueHref(lang,query)} className="catalogue-cta">{c.back}</a></div>}
    </div></div>;
  }
  const typeIcon=(type:PropertyType)=>type === "house" ? <House aria-hidden="true" /> : type === "condo" ? <Building aria-hidden="true" /> : type === "plex" ? <Blocks aria-hidden="true" /> : type === "land" ? <LandPlot aria-hidden="true" /> : <Building2 aria-hidden="true" />;
  const filtersLabel={fr:'Filtres',en:'Filters',zh:'筛选'}[lang];
  const showResults={fr:`Voir ${filtered.length} ${filtered.length===1?c.result:c.results}`,en:`Show ${filtered.length} ${filtered.length===1?c.result:c.results}`,zh:`查看 ${filtered.length} ${c.results}`}[lang];
  const savedCount = catalogueItems.filter(item=>library.saved.includes(item.reference||item.id)).length;
  const recentCount = catalogueItems.filter(item=>library.recent.includes(item.reference||item.id)).length;
  const libraryCounts = {all:0,saved:savedCount,recent:recentCount};
  return <div className="catalogue catalogue-browse">
    <div className="catalogue-shell catalogue-page-title">
      <h1 ref={heading} tabIndex={-1}>{guide?.title || (collection==='saved' ? libraryCopy.saved : collection==='recent' ? libraryCopy.recent : appliedFilters.transaction==='rent' ? homeRentalCopy[lang].title : c.all)}</h1>
      {guide?.description&&<p>{guide.description}</p>}
    </div>
    <div className="catalogue-shell catalogue-layout">
    <aside ref={filterSidebar} className="catalogue-sidebar" aria-label={filtersLabel}>
      <form className="catalogue-location-quick" role="search" aria-label={c.search} onSubmit={event=>{event.preventDefault();if(!invalid)applyFilters(filters);}}>
        <input type="search" aria-label={c.search} placeholder={{en:'City, keyword',fr:'Ville, mot-clé',zh:'城市或关键词'}[lang]} maxLength={120} value={filters.q} onChange={event=>change({q:event.target.value})} />
        <button type="submit" aria-label={{en:'Search',fr:'Rechercher',zh:'搜索'}[lang]} disabled={invalid}><Search aria-hidden="true" /></button>
      </form>
      <button type="button" className="filters-toggle" aria-expanded={filtersOpen} aria-controls="catalogue-filters" onClick={toggleFilters}><SlidersHorizontal aria-hidden="true"/>{filtersLabel}{active.length>0&&<span className="active-filter-count"> · {active.length}</span>}</button>
      <div className="catalogue-filters" id="catalogue-filters" data-open={filtersOpen||undefined}>
      <div className="sidebar-group"><h2>{c.type}</h2><div className="property-type-tabs" aria-label={c.type}><button type="button" aria-pressed={!filters.type} onClick={() => change({ type: "" },true)}><LayoutGrid aria-hidden="true"/>{c.all}</button>{propertyTypes.map(type => {
        const content=<>{typeIcon(type)}{c.types[type]}</>;
        return categoryCopy(lang,type)?<a key={type} href={categoryPath(lang,type as SeoCategory)} aria-current={filters.type===type?'page':undefined} onClick={event=>{
          if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
          event.preventDefault();change({type},true);
        }}>{content}</a>:<button type="button" key={type} aria-pressed={filters.type === type} onClick={() => change({ type },true)}>{content}</button>;
      })}</div>
      {filters.type==="daycare"&&<div className="property-type-tabs daycare-filter" role="group" aria-label={daycareLabels[lang].title}>{(["","subsidized","non-subsidized"] as const).map(value=><button type="button" key={value} aria-pressed={filters.daycareSubsidy===value} onClick={()=>change({daycareSubsidy:value},true)}>{value?daycareLabels[lang][value]:daycareLabels[lang].all}</button>)}</div>}</div>
      <form className="listing-filters" role="search" aria-label={c.browse} onSubmit={event => {event.preventDefault();if(invalid)return;applyFilters(filters);}}>
        <div className="filter-main"><label className="filter-location">{c.search}<span><Search aria-hidden="true" /><input type="search" maxLength={120} placeholder={c.searchPlaceholder} value={filters.q} onChange={event => change({ q: event.target.value })} /></span></label>
          <label className="transaction-filter">{{fr:"Transaction",en:"Listing",zh:"交易类型"}[lang]}<select value={filters.transaction||""} onChange={event=>change({transaction:event.target.value as Filters["transaction"]},true)}><option value="">{{fr:"Vente et location",en:"Sale and rent",zh:"出售及出租"}[lang]}</option><option value="sale">{{fr:"À vendre",en:"For sale",zh:"出售"}[lang]}</option><option value="rent">{{fr:"À louer",en:"For rent",zh:"出租"}[lang]}</option></select></label>
          <PriceRange filters={filters} lang={lang} invalid={invalid} onChange={change} ceiling={Math.max(filters.transaction==='rent'?5000:1000000,...catalogueItems.filter(item=>(!filters.type||item.type===filters.type)&&(!filters.transaction||(filters.transaction==='rent'?item.transaction==='rent'||item.transaction==='sale-rent':item.transaction!=='rent'))).map(item=>listingSearchPrice(item,filters.transaction)??0))}/>
          <label>{c.beds}<select value={filters.beds} onChange={event => change({ beds: event.target.value },true)}><option value="">{c.any}</option>{[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}{n===5?'+':''}</option>)}</select></label>
          <button className={`more-filters ${expanded ? "expanded" : ""}`} type="button" onClick={() => setExpanded(!expanded)} aria-expanded={expanded} aria-controls="extra-listing-filters"><SlidersHorizontal aria-hidden="true" />{expanded ? c.less : c.more}{extraCount > 0 && <span>{extraCount}</span>}</button>
        </div>
        {expanded && <div className="filter-extra" id="extra-listing-filters"><label>{c.baths}<select value={filters.baths} onChange={event => change({ baths: event.target.value },true)}><option value="">{c.any}</option>{[1, 2, 3, 4].map(n => <option key={n} value={n}>{n}+</option>)}</select></label><label>{c.mode}<select value={filters.mode} onChange={event => change({ mode: event.target.value as Filters["mode"] },true)}><option value="">{c.any}</option><option value="owner">{c.owner}</option><option value="broker">{c.broker}</option></select></label><label className="filter-checkbox"><input type="checkbox" checked={filters.parking} onChange={event => change({ parking: event.target.checked },true)} /><CarFront aria-hidden="true" />{c.parking}</label><label className="filter-checkbox"><input type="checkbox" checked={filters.outdoor} onChange={event => change({ outdoor: event.target.checked },true)} /><Trees aria-hidden="true" />{c.outdoor}</label></div>}
        {invalid && <p className="filter-error" id="price-range-error" role="alert">{c.rangeError}</p>}
        <div className="filter-submit"><button type="submit" className="catalogue-cta filters-done" disabled={invalid} onClick={showFilteredResults}>{showResults}</button>{active.length>0&&<button type="button" className="clear-filters" onClick={reset}>{c.reset}</button>}</div>
      </form>
      <div className="mobile-amenity-options"><AmenityToggles lang={lang} filters={filters} disabled={invalid} onChange={patch=>change(patch,true)}/></div>
      <p className="wanted-entry">{{en:'Still looking for the right property?',fr:'Vous cherchez encore la bonne propriété ?',zh:'还没有找到合适的房源？'}[lang]} <a href={`${homePath(lang)}#recherches`}>{{en:'Browse or post an anonymous wanted card',fr:'Consulter ou publier une recherche anonyme',zh:'浏览或发布匿名求购卡'}[lang]} →</a></p>
      </div>
    </aside>
    <div className="catalogue-results">
    <QuickAmenityFilters lang={lang} filters={filters} disabled={invalid} onChange={patch=>change(patch,true)} hasActiveFilters={active.length>0||!!ville} onReset={reset} resetLabel={c.reset}>
      {ville&&<button className="active-filter-chip" type="button" aria-label={`${c.remove}: ${cityInfo?.name||ville}`} onClick={()=>{const params=new URLSearchParams(collectionQuery(appliedFilters).replace(/^\?/,""));params.delete("ville");replaceCatalogueLocation(catalogueHref(lang,params.size?`?${params}`:""));}}><MapPin aria-hidden="true"/>{cityInfo?.name||ville}<X aria-hidden="true"/></button>}
      {active.filter(key=>key!=='pool'&&key!=='parking'&&key!=='elevator').map(key=><button className="active-filter-chip" key={key} type="button" aria-label={`${c.remove}: ${chip(key)}`} onClick={()=>change({[key]:defaultFilters[key]},true)}>{chip(key)}<X aria-hidden="true"/></button>)}
    </QuickAmenityFilters>    <details className="smart-search-entry" open={!!initialSentence}><summary><MessageSquareText aria-hidden="true"/><span>{{fr:'Recherche par critères',en:'Search by description',zh:'按描述搜索'}[lang]}</span><ChevronRight aria-hidden="true"/></summary>
    <SmartSearch lang={lang} items={catalogueItems} initialText={initialSentence} initialType={initialType} initialTransaction={initialTransaction} onApply={patch=>{
      const next={...defaultFilters,...patch,sort:appliedFilters.sort};
      setFilters(next);applyFilters(next);
    }}/></details>
    <div className="property-library"><div role="group" aria-label={libraryCopy.saved}>{(['all','saved','recent'] as const).map(value=><button key={value} type="button" aria-pressed={collection===value} onClick={()=>chooseCollection(value)}>{libraryCopy[value]}{libraryCounts[value]>0&&<span>{libraryCounts[value]}</span>}</button>)}</div>{collection!=='all'&&<p>{libraryCopy.note}{collection==='recent'&&<button type="button" onClick={clearRecent}>{libraryCopy.clear}</button>}</p>}</div>
    {/* Card titles are h3; this keeps the heading outline in order for screen readers. */}
    <h2 className="listing-sr-only">{{fr:'Résultats',en:'Results',zh:'搜索结果'}[lang]}</h2>
    <div className="results-toolbar" ref={resultsHeading} tabIndex={-1}><div className="result-count" role="status"><strong>{live.loading?feedback.loading:<>{filtered.length} {filtered.length === 1 ? c.result : c.results}</>}</strong><span className={publicListingsEnabled?'result-count-label':undefined}>{publicListingsEnabled ? pub.listings : c.countNote}</span></div><div className="results-controls"><label><span className="results-sort-label">{c.sort}</span><select value={filters.sort} onChange={event => change({ sort: event.target.value as Filters["sort"] },true)}>{Object.entries(c.sorts).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label><div className="view-toggle"><button type="button" aria-label={c.grid} aria-pressed={view === "grid"} onClick={() => setView("grid")}><LayoutGrid aria-hidden="true" /></button><button type="button" aria-label={c.list} aria-pressed={view === "list"} onClick={() => setView("list")}><List aria-hidden="true" /></button><button type="button" aria-label={mapCopy[lang].map} aria-pressed={view === "map"} onClick={() => setView("map")}><MapIcon aria-hidden="true" /></button><button type="button" aria-label={swipeLabel[lang]} title={swipeLabel[lang]} aria-pressed={view === "swipe"} onClick={() => setView("swipe")}><GalleryHorizontalEnd aria-hidden="true" /></button></div></div></div>
    <p className="results-feedback" role="status" aria-live="polite">{filterPending?feedback.updating:""}</p>
    {live.error && <CatalogueLoadError lang={lang} retry={live.retry}/>}
    {publicListingsEnabled && !live.loading && !live.error && !live.items.length && <p>{pub.noPublic}</p>}
    {!publicListingsEnabled && <DemoNotice lang={lang} />}
    <div className="catalogue-result-content" aria-busy={live.loading||filterPending}>
    {live.loading ? <CatalogueSkeleton list={view==='list'}/> : view==="map"&&filtered.length ? <MapView items={filtered} lang={lang} query={query}/> : view==="swipe"&&filtered.length ? <Suspense fallback={<CatalogueSkeleton/>}><SwipeDeck lang={lang} cards={filtered} query={query} onCompare={ids=>{setCompared(ids.slice(0,compareLimit));setComparing(true);}}/></Suspense> : filtered.length ? <div className={`property-grid ${view === "list" ? "property-list" : ""}`}>{filtered.map((item, index) => <PropertyCard key={item.id} item={item} lang={lang} query={query} eager={index === 0} compare={{selected:compared.includes(item.id),disabled:!compared.includes(item.id)&&compared.length>=compareLimit,toggle:()=>setCompared(ids=>ids.includes(item.id)?ids.filter(id=>id!==item.id):ids.length>=compareLimit?ids:[...ids,item.id])}} />)}</div> : live.error ? null : <div className="listing-empty"><Search aria-hidden="true" /><h2>{collection==='all'?c.empty:libraryCopy.empty}</h2><p>{collection==='all'?c.emptyHelp:libraryCopy.help}</p><button type="button" onClick={()=>{setFilters(defaultFilters);setAppliedFilters(defaultFilters);setCollection('all');replaceCatalogueLocation(cataloguePath(lang));}}>{collection==='all'?c.reset:libraryCopy.browse}</button></div>}
    </div>
    <CategoryGuide lang={lang} type={appliedFilters.type} />
    <section className="catalogue-seller-banner"><div><h2>{c.sellerTitle}<span className="catalogue-free-badge">{freeListingCopy[lang].badge}</span></h2><p>{c.sellerText}</p></div><a href="#publier" className="catalogue-cta">{pub.publish}<ArrowRight aria-hidden="true" /></a></section>
    {(()=>{const selected=compared.map(id=>catalogueItems.find(item=>item.id===id)).filter((item):item is Listing=>!!item);return <PropertyCompare lang={lang} columns={selected.map(item=>({id:item.id,title:propertyHeading(lang,item),href:`${propertyPath(lang,item.reference||item.id)}${query}`,image:item.image}))} rows={compareRows(selected,lang)} open={comparing} onOpen={()=>setComparing(true)} onClose={()=>setComparing(false)} onRemove={id=>setCompared(ids=>ids.filter(other=>other!==id))} onClear={()=>{setCompared([]);setComparing(false);}}/>;})()}
    </div>
    </div>
  </div>;
}
