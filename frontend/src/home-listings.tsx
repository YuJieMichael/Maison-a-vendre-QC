import {useState,type ReactNode} from 'react';
import {MapPin} from 'lucide-react';
import {ShowcaseProgress,useShowcase} from './showcase';
import {PropertyCard} from './listing-card';
import {homeHeroCover,homeSaleTitle,isRental,matchesHomeTransaction,selectFeaturedRentals,selectHomeHeroListings,selectHomeLatestListings,type HomeTransaction} from './home-lifestyle';
import {HomeRentals} from './home-rentals';
import {CatalogueSkeleton} from './catalogue-loading';
import {cataloguePath,catalogueHref,propertyPath,propertyHeading,cityPages,cityPath,citySlug} from './seo';
import {listingFallback,listings,type Listing} from './listings-data';
import {listingsCopy} from './listings-copy';
import {publicationCopy} from './publication-copy';
import {publicListingsEnabled,usePublicListings} from './lib/public-listings';
import {desktopHomePhotoMedia,fallBackToFullPicturePhoto,homeBackdropSources} from './lib/card-photo';
import {DemoNotice,listingPrice} from './listing-shared';
import type {Language} from './seller-copy';
import './listings.css';
import './property-browsing.css';
import './property-motion.css';
import './mobile-property-grid.css';

export function FeaturedProperties({lang,loadingPreview,salesOnly=false,transaction=''}: {lang:Language;loadingPreview?:ReactNode;salesOnly?:boolean;transaction?:HomeTransaction}) {
  const c = listingsCopy[lang];
  const live = usePublicListings();
  const items = publicListingsEnabled ? live.items : listings;
  const pub = publicationCopy[lang];
  if (live.loading && loadingPreview) return loadingPreview;
  const sales = transaction==='rent'?[]:items.filter(item=>matchesHomeTransaction(item,'sale'));
  return <>
    {!salesOnly&&transaction!=='sale'&&<HomeRentals lang={lang} items={selectFeaturedRentals(items)} loading={live.loading} error={live.error}/>}
    {transaction!=='rent'&&<section className="featured-properties section" id="proprietes">
    <div className="section-heading"><div><h2>{homeSaleTitle[lang]}</h2></div><a href={catalogueHref(lang,'transaction=sale')} className="listing-text-link">{c.viewAll}</a></div>
    {!publicListingsEnabled && <DemoNotice lang={lang} />}
    {live.loading && <><p role="status">{pub.loading}</p><CatalogueSkeleton/></>}
    {live.error && <p role="alert">{pub.actionError}</p>}
    {publicListingsEnabled && !live.loading && !live.error && !sales.length && <p>{pub.noPublic}</p>}
    <div className="property-grid">{selectHomeLatestListings(sales).map(item => <PropertyCard key={item.id} item={item} lang={lang} />)}</div>
    {!live.loading&&!live.error&&<HomeCityLinks lang={lang} items={items}/>}
  </section>}</>;
}

const backdropCopy = {
  en: { listings: 'Featured listings', photo: (position: number, count: number) => `Show photo ${position} of ${count}` },
  fr: { listings: 'Annonces en vedette', photo: (position: number, count: number) => `Afficher la photo ${position} sur ${count}` },
  zh: { listings: '精选房源', photo: (position: number, count: number) => `查看第 ${position} 张照片，共 ${count} 张` },
};

export function HomeListingBackdrop({lang, loadingPreview, transaction=''}: {lang: Language; loadingPreview?: ReactNode; transaction?:HomeTransaction}) {
  const live = usePublicListings();
  const [failed, setFailed] = useState<string[]>([]);
  const photos=publicListingsEnabled
    ? selectHomeHeroListings(live.items.filter(item=>matchesHomeTransaction(item,transaction) && item.image!==listingFallback && !failed.includes(item.image)))
    : [];
  const count = photos.length;
  const show=useShowcase(live.loading?0:count);
  const index=show.position;
  const item=photos[index];
  const t = backdropCopy[lang];

  if (live.loading) return loadingPreview ?? null;
  if (!item) return null;
  const rental = transaction==='rent'||(transaction===''&&isRental(item));

  return <div className="home-listing-backdrop">
    <div className="home-listing-frame" ref={show.host} data-running={show.running}
      onFocus={e=>{if(e.target.matches(':focus-visible'))show.pause()}}
      onMouseEnter={()=>show.hover(true)} onMouseLeave={()=>show.hover(false)}>
      <a className="home-listing-photo" {...show.touch} href={propertyPath(lang, item.reference || item.id)+(rental?'?transaction=rent':'')} aria-label={propertyHeading(lang, item)}>
        <span className="show-window">
          {photos.map((photo,i)=>{
            const lead=homeHeroCover(photo) ?? photo.image;
            const src=failed.includes(lead)?photo.image:lead;
            const sources=homeBackdropSources(src);
            return <picture key={photo.id+src}>
              <source media={desktopHomePhotoMedia} srcSet={sources.srcSet||src} sizes={sources.sizes}/>
              <img className={i===index?'home-listing-image':undefined}
              data-current={i===index||undefined} fetchPriority={i===index?'high':'low'}
              alt="" decoding="async" loading={i===index?'eager':'lazy'}
              onError={event=>{
                if(!fallBackToFullPicturePhoto(event.currentTarget,src))setFailed(current=>[...current,src]);
              }}/>
            </picture>;
          })}
        </span>
        <span className="home-listing-caption" key={item.id}><span>{item.city}</span><strong>{listingPrice(item,lang,rental?'rent':undefined)}</strong></span>
      </a>
      {count>1&&<ShowcaseProgress show={show}/>}
      {count > 1 ? <div className="home-listing-indicators" role="group" aria-label={t.listings}>
        {photos.map((photo, position) => <button type="button" key={photo.id} className="home-listing-indicator"
          aria-label={t.photo(position + 1, count)} aria-pressed={position === index % count}
          onClick={() => show.select(position)}/>)}
      </div> : <div className="home-listing-indicators" aria-hidden="true"><span className="home-listing-indicator is-current"/></div>}
    </div>
  </div>;
}

/** Preserve city shortcuts after the listings, using only published catalogue data. */
function HomeCityLinks({lang,items}:{lang:Language;items:Listing[]}){
  const title={en:'Explore by city',fr:'Explorer par ville',zh:'按城市查找'}[lang];
  const counts=new Map<string,number>();
  const pageSlugs=new Set(cityPages(items).map(page=>page.slug));
  for(const item of items){
    const city=(item.city||'').replace(/\s*\(.*\)\s*$/,'').trim();
    if(city)counts.set(city,(counts.get(city)||0)+1);
  }
  const cities=[...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,8);
  return cities.length?<nav className="home-cities" aria-label={title}><h3>{title}</h3><ul>{cities.map(([city,count])=><li key={city}><a href={pageSlugs.has(citySlug(city))?cityPath(lang,citySlug(city)):`${cataloguePath(lang)}?q=${encodeURIComponent(city)}`}><MapPin aria-hidden="true"/>{city}<span>{count}</span></a></li>)}</ul></nav>:null;
}

