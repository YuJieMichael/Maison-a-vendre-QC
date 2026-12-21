import {SpecializedLinks} from './specialized-links';
import {createPortal} from "react-dom";
import {useId,useEffect,useRef,lazy,Suspense,useState,type FormEvent,type ReactNode} from 'react';
import {MapPin,Search} from 'lucide-react';
import {homePropertyTypeLabels} from './home-property-collections';
import type {Language} from './seller-copy';
import {homeLifestyleTitle,homeSearchIntro,homeSaleBrowseLabel,type HomeTransaction} from './home-lifestyle';
import {catalogueHref} from './seo';
import {cityKeywordAliases} from './keyword-search';
import {QUEBEC_CITIES} from './quebec-cities';

const locationKey = (value:string) => value.trim().normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const publicLocations = new Map<string,string>(QUEBEC_CITIES.map(city=>[locationKey(city),city]));
for(const {base,aliases} of cityKeywordAliases) {
 for(const alias of aliases) publicLocations.set(locationKey(alias),base);
}
import {queueSearchIntent} from './lib/discovery-handoff';
import {openInSite} from './lib/public-navigation';
import './home-search-hero.css';
import './home-property-collections.css';
import {WorkspaceErrorBoundary} from './workspace-error-boundary';

// The backdrop shares the catalogue chunk with the cards below.
const HomeListingBackdrop=lazy(()=>import('./home-listings').then(module=>({default:module.HomeListingBackdrop})));

const searchCopy={
 en:{query:'Location or search criteria',field:'City or search criteria',placeholder:'e.g. Montréal',type:'Property type',search:'Search',all:'All properties',plex:'Plexes',commercial:'Commercial',error:'We couldn’t transfer your search. Open the listings and try again.',open:'Browse listings'},
 fr:{query:'Lieu ou critères de recherche',field:'Ville ou critères de recherche',placeholder:'Ex. Montréal',type:'Type de propriété',search:'Rechercher',all:'Toutes les propriétés',plex:'Plex',commercial:'Commercial',error:'Votre recherche n’a pas été transférée. Ouvrez les annonces et réessayez.',open:'Voir les annonces'},
 zh:{query:'城市、地区或找房需求',field:'城市或找房需求',placeholder:'例如：蒙特利尔',type:'物业类型',search:'搜索房源',all:'全部物业',plex:'多户住宅',commercial:'商业物业',error:'找房需求暂时无法带入，请打开目录后重新输入。',open:'打开房源目录'}
};

const transactionCopy={
 en:{label:'Transaction type',all:'All',sale:'Buy',rent:'Rent'},
 fr:{label:'Type de transaction',all:'Tout',sale:'Acheter',rent:'Louer'},
 zh:{label:'交易类型',all:'全部',sale:'买房',rent:'租房'},
};
const transactions=['','rent','sale'] as const;

function CityField({query,change,label,placeholder,compact=false}:{
 query:string; change:(value:string)=>void; label:string; placeholder:string; compact?:boolean;
}){
 const id=useId();
 const [open,setOpen]=useState(false),[active,setActive]=useState(-1);
 const key=locationKey(query);
 useEffect(()=>{if(active>=0)document.getElementById(id+active)?.scrollIntoView({block:"nearest",behavior:"instant"});},[active,id]);
 const matches=open&&key?QUEBEC_CITIES.filter(city=>locationKey(city).startsWith(key)&&locationKey(city)!==key).slice(0,4):[];
 const choose=(city:string)=>{change(city);setOpen(false);setActive(-1);};
 return <div className="city-field">
  <input id={compact?undefined:'home-search-query'} name="query" type="search" role="combobox"
   aria-label={label} placeholder={placeholder} maxLength={300} autoComplete="off" value={query}
   aria-autocomplete="list" aria-expanded={!!matches.length} aria-controls={matches.length?id:undefined}
   aria-activedescendant={matches[active]?id+active:undefined}
   onChange={e=>{change(e.target.value);setOpen(true);setActive(-1);}}
   onBlur={()=>{setOpen(false);setActive(-1);}}
   onKeyDown={e=>{
    if(e.nativeEvent.isComposing)return;
    if(e.key==='Escape'&&matches.length){e.preventDefault();setOpen(false);setActive(-1);}
    if(!matches.length)return;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
     e.preventDefault();setActive(e.key==='ArrowDown'?(active+1)%matches.length:active<=0?matches.length-1:active-1);
    }
    if(e.key==='Enter'&&matches[active]){e.preventDefault();choose(matches[active]);}
   }}/>
  {!!matches.length&&<div role="listbox" id={id} aria-label={label} className="city-options">
   {matches.map((city,i)=><div key={city} id={id+i} role="option" aria-selected={active===i}
    onMouseDown={e=>e.preventDefault()} onClick={()=>choose(city)}><MapPin size={15} aria-hidden="true"/>{city}</div>)}
  </div>}
 </div>;
}

export function HomeSearchHero({lang,mosaicPreview,transaction,setTransaction}:{
 lang:Language;mosaicPreview?:ReactNode;transaction:HomeTransaction;setTransaction:(value:HomeTransaction)=>void;
}){
 const t=searchCopy[lang], modes=transactionCopy[lang];
 const [query,setQuery]=useState(''),[type,setType]=useState(''),[error,setError]=useState(false);
 const backdropPreview=transaction===''?mosaicPreview:undefined;
 const field=useRef<HTMLDivElement>(null);
 const [header,setHeader]=useState<HTMLElement|null>(null);
 const [docked,setDocked]=useState(false);
 useEffect(()=>{
  const target=field.current, host=document.querySelector<HTMLElement>('.public-site-header');
  if(!target||!host||!window.IntersectionObserver)return;
  setHeader(host);
  let observer:IntersectionObserver;
  const watch=()=>{
   observer?.disconnect();
   const edge=host.offsetHeight;
   observer=new IntersectionObserver(([entry])=>{
    setDocked(entry.boundingClientRect.bottom<=edge+1);
   },{rootMargin:'-'+edge+'px 0px 0px'});
   observer.observe(target);
  };
  watch();
  const resize=new ResizeObserver(watch);
  resize.observe(host);
  return ()=>{resize.disconnect();observer.disconnect();};
 },[]);
 const params=new URLSearchParams();
 if(transaction)params.set('transaction',transaction);
 if(type)params.set('type',type);
 const href=catalogueHref(lang,params.toString());
 function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();setError(false);
  const city=publicLocations.get(locationKey(query));
  if(city&&!type){
   queueSearchIntent('');
   params.set('q',city);
   openInSite(catalogueHref(lang,params.toString()));
   return;
  }
  // Keep sentence criteria private and retain the catalogue's review step.
  // Blank browsing clears an old handoff without depending on browser storage.
  if(!queueSearchIntent(query)&&query.trim()){setError(true);return;}
  openInSite(href);
 }
 const category=homePropertyTypeLabels[lang];
 const options=[['',t.all],['hotel-motel',category.hotel],['daycare',category.daycare],['land',category.land],['business',category.business],['house',category.house],['condo',category.condo],['plex',t.plex],['commercial',t.commercial]];
 return <>
 {header&&createPortal(
  <form className="dock-search" role="search" aria-label={t.search} data-visible={docked} onSubmit={submit}>
   <select aria-label={modes.label} value={transaction} onChange={e=>setTransaction(e.target.value as HomeTransaction)}>
    {transactions.map(value=><option key={value} value={value}>{value?modes[value]:modes.all}</option>)}
   </select>
   <CityField compact query={query} change={setQuery} label={t.query} placeholder={{fr:'Ville',en:'City',zh:'城市'}[lang]}/>
   <button type="submit" aria-label={t.search}><Search size={18} aria-hidden="true"/></button>
   {error&&docked&&<span role="alert">{t.error} <a href={href}>{t.open}</a></span>}
  </form>,header)}
 <section id="top" className="search-home" aria-labelledby="home-search-title">
  <div className="home-lifestyle-bar">
   <div className="home-lifestyle-inner">
   <div className="home-market-copy">
   <h1 id="home-search-title">{homeLifestyleTitle[lang]}</h1>
   <p className="home-market-intro">{homeSearchIntro[lang]}</p>
   <div className="home-lifestyle-search">
    <form className="home-search-form" role="search" onSubmit={submit}>
     <div className="home-search-filters">
      <div className="home-search-modes" role="group" aria-label={modes.label}>
       {transactions.map(value=><button key={value} type="button" aria-pressed={transaction===value} onClick={()=>setTransaction(value)}>
        {value ? modes[value] : modes.all}<span className="mode-rule" aria-hidden="true"/>
       </button>)}
      </div>
      <label className="home-search-type">
       <span className="home-search-label">{t.type}</span>
       <select name="propertyType" value={type} onChange={event=>setType(event.target.value)}>
        {options.map(([value,label])=><option value={value} key={value}>{label}</option>)}
       </select>
      </label>
     </div>
     <label className="home-search-mobile-label" htmlFor="home-search-query">{t.field}</label>
     <div ref={field} className="home-search-field">
      <div className="home-search-query">
       <MapPin aria-hidden="true"/>
       <CityField query={query} change={setQuery} label={t.query} placeholder={t.placeholder}/>
      </div>
      <button type="submit" className="home-search-submit" aria-label={t.search} title={t.search}>
       <Search aria-hidden="true"/><span>{t.search}</span>
      </button>
     </div>
    </form>
    <a className="home-sale-shortcut" href={catalogueHref(lang,'transaction=sale')}>{homeSaleBrowseLabel[lang]}</a>
    <SpecializedLinks lang={lang}/>
    {error&&!docked&&<p className="home-search-note home-search-error" role="alert">{t.error} <a href={href}>{t.open}</a></p>}
   </div>
   </div>
   <div className="home-search-top">
   <WorkspaceErrorBoundary lang={lang} fallback={backdropPreview}>
    <Suspense fallback={backdropPreview ?? null}><HomeListingBackdrop key={transaction} lang={lang} transaction={transaction} loadingPreview={backdropPreview}/></Suspense>
   </WorkspaceErrorBoundary>
   </div>
   </div>
  </div>
 </section></>;
}
