import {ArrowRight, CalendarDays, MessageCircle} from 'lucide-react';
import type {Language} from './seller-copy';
import {publicationCopy} from './publication-copy';

export function PropertyContact({reference,lang,price,mobile=false}:{reference:string;lang:Language;price:string;mobile?:boolean}){
  const c={
    fr:{team:'Équipe Maison à vendre QC',visit:'Demander une visite',note:'Sans compte. Votre demande inclut la référence du bien. La date de visite sera confirmée avec vous.',languages:'Français · English · 中文'},
    en:{team:'Maison à vendre QC team',visit:'Request a viewing',note:'No account needed. Your request includes this property’s reference. The viewing time will be confirmed with you.',languages:'Français · English · 中文'},
    zh:{team:'Maison à vendre QC 团队',visit:'申请看房',note:'无需注册，咨询会自动附上房源编号。看房时间需由团队与您确认。',languages:'Français · English · 中文'},
  }[lang];
  const href=`#acheter?listing=${encodeURIComponent(reference)}`;
  const viewingHref=`${href}&intent=viewing`;
  if(mobile)return <div className="property-contact-mobile"><strong>{price}</strong><a className="catalogue-cta" href={viewingHref}><CalendarDays aria-hidden="true"/>{c.visit}</a></div>;
  return <aside className="detail-contact">
    <h2>{publicationCopy[lang].contact}</h2>
    <div className="contact-team"><span aria-hidden="true">MQ</span><div><strong>{c.team}</strong><small>{c.languages}</small></div></div>
    <a href={href} className="catalogue-cta"><MessageCircle aria-hidden="true"/>{publicationCopy[lang].enquire}<ArrowRight aria-hidden="true"/></a>
    <a href={viewingHref} className="contact-viewing"><CalendarDays aria-hidden="true"/>{c.visit}</a>
    <p className="contact-footnote">{c.note}</p>
  </aside>;
}
