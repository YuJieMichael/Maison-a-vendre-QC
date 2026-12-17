import type {Language} from './seller-copy';
import type {Listing} from './listings-data';
import {overviewTitle, propertyOverview} from './property-overview';
import {DescriptionLayout} from './description-layout';
import {publicPropertyDescription} from './lib/public-property-copy';

/** A concise public overview with nearby places available on request. */
export function PropertyOverview({item, lang}: {item: Listing; lang: Language}) {
  const description = publicPropertyDescription(item.descriptionTranslations?.[lang] || item.description);
  const paragraphs = description ? [description] : propertyOverview(lang, item);
  return <section className="detail-section listing-overview"><h2>{overviewTitle[lang]}</h2>
    {paragraphs.map(text => <DescriptionLayout key={text} text={text} lang={lang}/>)}
  </section>;
}
