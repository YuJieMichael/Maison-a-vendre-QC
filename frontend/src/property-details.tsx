import {propertyFeatureGroups} from './property-feature-groups';
import type {Listing} from './listings-data';
import type {Language} from './seller-copy';
import {propertyDetailCopy} from './property-detail-copy';
import {publicPropertyFeatures} from './lib/public-property-copy';

const unavailable = /^(?:à confirmer|to confirm|unknown|not published|待确认|待核实|未公开|待经纪确认)[.!。]?$/i;

export function PropertyDetails({item,lang,facts}:{item:Listing;lang:Language;facts:string[][]}) {
  const c=propertyDetailCopy[lang];
  const seen=new Set<string>();
  const features=publicPropertyFeatures(item.features).filter(feature=>{
    const value=feature.value[lang]?.trim();
    // These already appear in the heading, primary metrics or transaction summary.
    if(!value||unavailable.test(value)||['guestRooms','capacity','Genre de commerce'].includes(feature.key))return false;
    const signature=feature.label[lang].trim().toLowerCase()+':'+value.toLowerCase();
    if(seen.has(signature))return false;
    seen.add(signature);return true;
  });
  return <section className="property-details-fold" key={`${item.id}-${lang}`}>
    <h2>{c.details}</h2>
    <div className="property-details-body">
      {propertyFeatureGroups(features,lang).map(group=><section key={group.title}><h3>{group.title}</h3><dl className="detail-facts imported-features">{group.entries.map(feature=><div key={feature.key} className={feature.value[lang].length>(lang==='zh'?18:44)?'feature-wide':undefined}><dt>{feature.label[lang]}</dt><dd>{feature.value[lang]}</dd></div>)}</dl></section>)}
      {!!facts.length&&<dl className="detail-facts">{facts.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
    </div>
  </section>;
}

export function PropertyDocumentRequest({item,lang}:{item:Listing;lang:Language}) {
  if(!item.real)return null;
  const c=propertyDetailCopy[lang];
  return <section className="property-document-request">
    <h2>{c.documents}</h2><p>{c.intro}</p>
    <a className="contact-viewing" href={`#acheter?listing=${encodeURIComponent(item.reference||item.id)}&intent=documents`}>{c.documents}</a>
  </section>;
}
