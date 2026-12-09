import type {Language} from './seller-copy';
import {listings} from './listings-data';
import {propertyHeading,propertyPath} from './seo';
import {publicListingsEnabled,usePublicListings} from './lib/public-listings';

/** Public context only. A missing photo or catalogue response never blocks an enquiry. */
export function EnquiryProperty({reference,lang}:{reference:string;lang:Language}) {
  const live=usePublicListings();
  const item=(publicListingsEnabled?live.items:listings).find(item=>(item.reference||item.id)===reference);
  const c={
    en:{title:'Property you are asking about',reference:'Ref.',loading:'Loading property details…',unavailable:'Property details are temporarily unavailable. Your enquiry will still include this reference.',illustration:'Illustration'},
    fr:{title:'La propriété qui vous intéresse',reference:'Réf.',loading:'Chargement de la propriété…',unavailable:'Les détails sont temporairement indisponibles. Votre demande conservera cette référence.',illustration:'Illustration'},
    zh:{title:'您正在咨询的房源',reference:'编号',loading:'正在载入房源资料…',unavailable:'暂时无法显示房源资料，咨询仍会附上此编号。',illustration:'示意图'},
  }[lang];
  return <aside className="enquiry-property-summary" aria-label={c.title} aria-busy={live.loading} aria-live="polite">
    {item?.image&&!item.confidential&&<div className="enquiry-property-photo"><img src={item.image} alt="" width={88} height={76} onError={event=>{event.currentTarget.hidden=true;}}/>{item.source?.placeholder&&<small>{c.illustration}</small>}</div>}
    <div><span>{c.title}</span><a className={!item?'enquiry-reference':undefined} href={propertyPath(lang,reference)}><strong>{item?propertyHeading(lang,item):`${c.reference} #${reference}`}</strong></a>{item&&<small className="enquiry-reference">{c.reference} #{reference}</small>}
      {!item&&<p>{live.loading?c.loading:c.unavailable}</p>}
    </div>
  </aside>;
}
