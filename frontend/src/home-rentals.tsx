import type {Language} from './seller-copy';
import type {Listing} from './listings-data';
import {PropertyCard} from './listing-card';
import {homeRentalCopy} from './home-lifestyle';
import {catalogueHref} from './seo';
import {publicationCopy} from './publication-copy';
import {CatalogueSkeleton} from './catalogue-loading';
import {homeRentalSizes} from './lib/card-photo';
import './home-rentals-layout.css';

export function HomeRentals({lang, items, loading=false, error=false, interactive=true}: {
  lang: Language;
  items: Listing[];
  loading?: boolean;
  error?: boolean;
  interactive?: boolean;
}) {
  const copy=homeRentalCopy[lang];
  return <section className="featured-properties featured-rentals section" id="locations">
    <div className="section-heading"><h2>{copy.title}</h2><a href={catalogueHref(lang,'transaction=rent')} className="listing-text-link">{copy.browse}</a></div>
    {loading ? <CatalogueSkeleton/> : error ? <p role="alert">{publicationCopy[lang].actionError}</p> :
      items.length ? <div className="property-grid">{items.map((item,index)=>
        <PropertyCard key={item.id} item={item} lang={lang} query="?transaction=rent"
          showcase={index===0} eager={index===0} showFavorite={interactive} sizes={homeRentalSizes}/>
      )}</div> : <p>{copy.empty}</p>}
  </section>;
}
