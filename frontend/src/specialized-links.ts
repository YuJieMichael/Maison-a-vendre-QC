import {createElement as h} from 'react';
import {Hotel, Baby, ArrowUpRight} from 'lucide-react';
import {categoryPath, type SeoLanguage} from './seo.ts';

// Set only confirmed, operational HTTPS destinations. Language overrides are optional.

export const specializedDomains: Record<'hotel-motel'|'daycare', Partial<Record<SeoLanguage,string>>> = {
  'hotel-motel': {fr:'https://motelavendre.ca/fr/',en:'https://motelavendre.ca/en/',zh:'https://motelavendre.ca/zh/'},
  daycare: {fr:'https://garderieavendreqc.ca/fr/',en:'https://garderieavendreqc.ca/en/',zh:'https://garderieavendreqc.ca/zh/'},
};
const labels = {
  fr: ['Hôtels et motels à vendre','Garderies à vendre'],
  en: ['Hotels & Motels for Sale','Daycares for Sale'],
  zh: ['酒店及汽车旅馆出售','幼儿园出售'],
};
export function SpecializedLinks({lang}: {lang:SeoLanguage}) {
  return h('nav',{className:'specialized-links','aria-label':{fr:'Propriétés spécialisées',en:'Specialized properties',zh:'专业物业'}[lang]},
    ...(['hotel-motel','daycare'] as const).map((type,index)=>{
      const configured=specializedDomains[type][lang];
      const external=!!configured && /^https:\/\/[^\s]+$/.test(configured);
      return h('a',{key:type,href:external?configured:categoryPath(lang,type),target:external?'_blank':undefined,rel:external?'noopener':undefined,'data-specialist-referral':external?type:undefined},
        h(index===0?Hotel:Baby,{size:18,'aria-hidden':true}),h('span',null,labels[lang][index]),external?h(ArrowUpRight,{size:15,'aria-hidden':true}):null);
    }));
}
