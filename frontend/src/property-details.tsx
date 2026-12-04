import type {Listing} from './listings-data';
import type {Language} from './seller-copy';
import {compactPropertyDescription,propertyDetailCopy} from './property-detail-copy';
import {publicPropertyDescription,publicPropertyFeatures} from './lib/public-property-copy';

const unavailable = /^(?:à confirmer|to confirm|unknown|not published|待确认|待核实|未公开|待经纪确认)[.!。]?$/i;

export function PropertyDetails({item,lang,facts}:{item:Listing;lang:Language;facts:string[][]}) {
  const c=propertyDetailCopy[lang];
  const description=publicPropertyDescription(item.descriptionTranslations?.[lang]||item.description);
  const fullDescription=description && compactPropertyDescription(description,lang)!==description.replace(/\s+/g,' ').trim();
  const seen=new Set<string>();
  const features=publicPropertyFeatures(item.features).filter(feature=>{
    const value=feature.value[lang]?.trim();
    // These already appear in the heading, primary metrics or transaction summary.
    if(!value||unavailable.test(value)||['guestRooms','capacity','Genre de commerce'].includes(feature.key))return false;
    const signature=feature.label[lang].trim().toLowerCase()+':'+value.toLowerCase();
    if(seen.has(signature))return false;
    seen.add(signature);return true;
  });
  return <details className="property-details-fold" key={`${item.id}-${lang}`}>
    <summary>{c.details}</summary>
    <div className="property-details-body">
      {!!features.length&&<dl className="detail-facts imported-features">{features.map(feature=><div key={feature.key} className={feature.value[lang].length>(lang==='zh'?18:44)?'feature-wide':undefined}><dt>{feature.label[lang]}</dt><dd>{feature.value[lang]}</dd></div>)}</dl>}
      {!!facts.length&&<dl className="detail-facts">{facts.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
      {fullDescription&&<section className="property-full-description"><h3>{c.description}</h3><p className="publication-description">{description}</p></section>}
    </div>
  </details>;
}

export function PropertyDocumentRequest({item,lang}:{item:Listing;lang:Language}) {
  if(!item.real)return null;
  const c=propertyDetailCopy[lang];
  return <section className="property-document-request">
    <h2>{c.documents}</h2><p>{c.intro}</p>
    <a className="contact-viewing" href={`#acheter?listing=${encodeURIComponent(item.reference||item.id)}&intent=documents`}>{c.documents}</a>
  </section>;
}
