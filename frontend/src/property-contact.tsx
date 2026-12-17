import {ArrowRight, CalendarDays} from 'lucide-react';
import type {Language} from './seller-copy';
import {propertyActionCopy, propertyEnquiryHref, viewingKind, viewingLabel, type ViewingPlacement} from './property-actions';
import {trackPropertyEnquiryEvent} from './lib/google-ads-measurement.mjs';

type Contact = {reference:string;lang:Language;propertyType:string;rental?:boolean};
type ContactCard = Contact & {price:string;placement:'sidebar'|'mobile'|'final'};

export function ViewingLink({reference,lang,propertyType,rental,placement}: Contact & {placement:ViewingPlacement}) {
  return <a className="catalogue-cta property-viewing-link" href={propertyEnquiryHref(reference,'viewing',placement,rental)}
    onClick={()=>trackPropertyEnquiryEvent('property_viewing_cta_click',lang,placement)}>
    <CalendarDays aria-hidden="true" /><span>{viewingLabel(lang,propertyType)}</span><ArrowRight aria-hidden="true" className="property-viewing-arrow" />
  </a>;
}

export function PropertyContact({price,placement,...item}: ContactCard) {
  const c=propertyActionCopy[item.lang];
  const kind=viewingKind(item.propertyType);
  const invitation=kind==='landView'?c.land:kind==='privateView'?c.business:c.inPerson;
  if(placement==='mobile') return <div className="property-contact-mobile">
    <strong>{price}</strong><ViewingLink {...item} placement={placement}/>
  </div>;
  if(placement==='final') return <section className="property-final-contact">
    <div><h2>{c.final}</h2><p>{c.finalDetail}</p></div><ViewingLink {...item} placement={placement}/>
  </section>;
  return <aside className="detail-contact property-contact">
    <p className="contact-eyebrow">{c.interested}</p>
    <h2>{invitation}</h2>
    <p className="contact-price">{price}</p>
    <ViewingLink {...item} placement={placement}/>
    <a className="contact-viewing" href={propertyEnquiryHref(item.reference,'question',placement,item.rental)}
      onClick={()=>trackPropertyEnquiryEvent('property_question_click',item.lang,placement)}>{c.question}</a>
    <p className="contact-footnote">{c.footnote}</p>
    <div className="contact-team"><strong>Maison à vendre QC</strong><small>Français · English · 中文</small></div>
  </aside>;
}
