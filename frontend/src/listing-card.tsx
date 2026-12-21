import {observeListingImpression} from './lib/traffic-metrics';
import {homeCover} from './home-lifestyle';
import {PhoneControls,useShowcase} from './showcase';
import {useCallback,useEffect,useRef,useState} from 'react';
import {
  Baby, BedDouble, Bath, BriefcaseBusiness, Building2, CalendarDays, CarFront,
  Droplets, Hotel, House, LandPlot, MapPin, ShieldCheck, Square, Users,
} from 'lucide-react';
import {cardPhotoSources,cardSizes,homeRentalSizes,listingPhotoDimensions,fallBackToFullPhoto,fallBackToFullPicturePhoto,mobileRentalPhotoMedia} from './lib/card-photo';
import {listingCardContent, listingCardMedia, listingIllustration, type ListingCardFact} from './listing-card-data';
import {listingsCopy} from './listings-copy';
import type {Listing} from './listings-data';
import {SaveProperty} from './property-library';
import {propertyPath} from './seo';
import type {Language} from './seller-copy';
import {publicationCopy} from './publication-copy';
import {compareCopy} from './property-compare';
import './listing-card.css';

const categoryIcons = {
  house: House, condo: Building2, plex: Building2, commercial: Building2,
  'hotel-motel': Hotel, daycare: Baby, business: BriefcaseBusiness, land: LandPlot,
};
const factIcons: Record<ListingCardFact['icon'], typeof House> = {
  beds: BedDouble, baths: Bath, area: Square, parking: CarFront, hotel: Hotel,
  business: BriefcaseBusiness, capacity: Users, subsidy: ShieldCheck, building: Building2,
  land: LandPlot, services: Droplets, calendar: CalendarDays,
};

function CardPhoto({item, disclosure, missingDisclosure, eager, sizes}: {item: Listing; disclosure: string; missingDisclosure: string; eager: boolean;sizes:string}) {
  const [failed, setFailed] = useState(false);
  const [fadeIn, setFadeIn] = useState(false);
  const pending = useRef(false);
  const attach = useCallback((node: HTMLImageElement|null)=>{
    pending.current=!!node&&!node.complete;
  },[]);
  const media = listingCardMedia(item);
  const image = listingIllustration(item) ?? item.image;
  if ((media === 'photo' || media === 'illustration') && !failed) {
    return <img ref={attach}
      src={image} {...cardPhotoSources(image,sizes)} {...listingPhotoDimensions(image)} alt={media === 'illustration' ? disclosure : ''} draggable={false}
      loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding={eager?'sync':'async'}
      data-photo-fade={fadeIn||undefined}
      onLoad={event=>{
        if(!pending.current)return;
        pending.current=false;
        if(eager||media!=='photo')return;
        const timing=performance.getEntriesByName?.(event.currentTarget.currentSrc,'resource').at(-1) as PerformanceResourceTiming|undefined;
        if(timing?.transferSize===0&&timing.decodedBodySize>0)return;
        setFadeIn(true);
      }}
      onError={event => { if (!fallBackToFullPhoto(event.currentTarget, image)) setFailed(true); }}/>
  }
  const Icon = categoryIcons[item.type];
  return <div className="listing-tile-placeholder" data-kind={failed ? 'missing' : media}>
    <Icon aria-hidden="true"/>
    <span>{failed ? missingDisclosure : disclosure}</span>
  </div>;
}

type CompareToggle = {selected: boolean; disabled: boolean; toggle: () => void};

type CardProps = { showcase?:boolean; sizes?:string;
  item: Listing; lang: Language; query?: string; eager?: boolean; compare?: CompareToggle; showFavorite?: boolean;
};
export function PropertyCard(props:CardProps){
  return props.showcase && props.item.real && !props.item.confidential && !props.item.source?.placeholder
    ? <FirstRental {...props}/> : <Card {...props}/>;
}
function FirstRental(props:CardProps){
  const [broken,setBroken]=useState<string[]>([]);
  const [visited,setVisited]=useState<string[]>([]);
  const sources=[...new Set([props.item.image,homeCover(props.item.image,props.item.photos),...(props.item.photos||[])])].filter(src=>src&&!broken.includes(src)).slice(0,3);
  const show=useShowcase(sources.length,true);
  const current=sources[show.position];
  const next=sources[(show.position+1)%sources.length];
  useEffect(()=>{
    if(!current||show.position===0)return;
    setVisited(previous=>previous.includes(current)?previous:[...previous,current]);
  },[current,show.position]);
  useEffect(()=>{
    // The carousel advances after eight visible seconds. Fetch just its next
    // slide halfway through the current one, or immediately on manual selection.
    if(!show.running||!next||next===sources[0])return;
    const timer=window.setTimeout(()=>{
      setVisited(previous=>previous.includes(next)?previous:[...previous,next]);
    },4000);
    return ()=>window.clearTimeout(timer);
  },[show.running,next,sources[0]]);
  return <Card {...props} gallery={{show,sources,visited,fail:src=>setBroken(prev=>[...prev,src])}}/>;
}
function Card({item,lang,query='',eager=false,compare,showFavorite=true,sizes=cardSizes,gallery}:CardProps & {
 gallery?:{show:ReturnType<typeof useShowcase>;sources:string[];visited:string[];fail:(src:string)=>void}
}){
  const c = listingsCopy[lang];
  const rentalSearch = new URLSearchParams(query).get('transaction') === 'rent';
  const card = listingCardContent(item, lang, rentalSearch);
  const id = item.reference || item.id;
  const ownerLabel = item.mode === 'owner' ? (item.real ? publicationCopy[lang].hybrid : c.owner) : null;
  const impression=useRef<HTMLElement>(null);
  useEffect(()=>{
    if(item.real&&item.reference&&impression.current)return observeListingImpression(impression.current,item.reference);
  },[item.real,item.reference]);
  return <article ref={impression} className="property-card listing-tile" data-running={gallery?.show.running}>
    <a className="property-card-link listing-tile-link" href={propertyPath(lang,id)+query} draggable={false}>
      <div className="listing-tile-media" data-slide={gallery?.show.position} ref={gallery?.show.host} {...gallery?.show.touch}>
        <CardPhoto key={item.image} item={item} disclosure={card.disclosure} missingDisclosure={card.missingDisclosure} eager={eager} sizes={sizes}/>
        {gallery?.sources.slice(1).map((src,i)=>{
          const selected=gallery.show.position===i+1;
          if(!selected&&!gallery.visited.includes(src))return null;
          const sources=cardPhotoSources(src,homeRentalSizes);
          return <picture key={src}>
            <source media={mobileRentalPhotoMedia} srcSet={sources.srcSet||src} sizes={sources.sizes}/>
            <img className="show-extra" loading={selected?'eager':'lazy'} fetchPriority={selected?'auto':'low'} decoding="async" alt=""
              data-current={selected||undefined}
              onError={event=>{if(!fallBackToFullPicturePhoto(event.currentTarget,src))gallery.fail(src);}}/>
          </picture>;
        })}
      </div>
      <div className="listing-tile-body">
        <div className="listing-caption">
          {card.title !== card.type && <span>{card.type}</span>}
          <span>{item.real ? card.transaction : c.demo}</span>
        </div>
        <p className="listing-tile-price" data-known={card.priceKnown}><strong>{card.price}</strong>{card.suffix && <span>{card.suffix}</span>}</p>
        <h3 className="listing-tile-title">{card.title}</h3>
        {card.city && <p className="listing-tile-location"><MapPin aria-hidden="true"/><span>{card.city}{card.postal && ` · ${card.postal}`}</span></p>}
        {!!card.facts.length && <ul className="listing-tile-facts">
          {card.facts.map(fact => {
            const Icon = factIcons[fact.icon];
            return <li key={fact.icon+fact.text}><Icon aria-hidden="true"/><span>{fact.text}</span></li>;
          })}
        </ul>}
        {ownerLabel && <div className="listing-owner">{ownerLabel}</div>}
      </div>
    </a>
    {gallery&&gallery.sources.length>1&&<PhoneControls show={gallery.show} lang={lang} count={gallery.sources.length}/>}
    {showFavorite && <SaveProperty id={id} lang={lang} quiet/>}
    {compare && <label className="compare-toggle" title={compare.disabled ? compareCopy[lang].limit : undefined}>
      <input type="checkbox" checked={compare.selected} disabled={compare.disabled} onChange={compare.toggle}/>
      {compareCopy[lang].add}
    </label>}
  </article>;
}
