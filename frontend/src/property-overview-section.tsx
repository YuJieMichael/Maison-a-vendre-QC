import type {Language} from './seller-copy';
import type {Listing} from './listings-data';
import {overviewTitle, propertyOverview} from './property-overview';
import {NearbyPlaces} from './nearby-places';
import {DescriptionLayout} from './description-layout';
import {publicPropertyDescription} from './lib/public-property-copy';

/** A concise public overview with nearby places available on request. */
export function PropertyOverview({item, lang}: {item: Listing; lang: Language}) {
  const description = publicPropertyDescription(item.descriptionTranslations?.[lang] || item.description);
  const paragraphs = description ? [description] : propertyOverview(lang, item);
  const located = !!item.reference && !!item.coordinates && item.source?.locationStatus !== 'unverified';
  return <section className="detail-section listing-overview"><h2>{overviewTitle[lang]}</h2>
    {paragraphs.map(text => <DescriptionLayout key={text} text={text}/>)}
    <div className="overview-boxes">
      {located && <NearbyPlaces reference={item.reference!} approximate={item.source?.locationStatus === 'approximate'} lang={lang}/>}
    </div>
  </section>;
}
