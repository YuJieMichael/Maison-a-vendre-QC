import {Building2, LandPlot, MapPin, Thermometer, Trees} from 'lucide-react';
import {detailFeatures,propertyFeatureGroups,roomDimensions} from './property-feature-groups';
import {propertyHighlights} from './property-highlights';
import type {Listing} from './listings-data';
import type {Language} from './seller-copy';
import {propertyDetailCopy} from './property-detail-copy';

const copy = {
 fr:{highlights:'Ce qui distingue cette propriété',details:'Informations sur la propriété',room:'Pièce',dimensions:'Dimensions'},
 en:{highlights:'What makes this property special',details:'Property details',room:'Room',dimensions:'Dimensions'},
 zh:{highlights:'房源亮点',details:'房源信息',room:'房间',dimensions:'尺寸'},
};
const highlightIcons={comfort:Thermometer,outdoor:Trees,building:Building2,land:LandPlot,location:MapPin};

export function listingDetailFeatures(item:Listing,lang:Language) {
  return detailFeatures(item.features,lang,{hasParking:item.parking!=null||!!item.parkingSpaces,hasLot:!!item.lotArea});
}

export function PropertyHighlights({item,lang}:{item:Listing;lang:Language}) {
  const highlights=propertyHighlights(listingDetailFeatures(item,lang),lang);
  if(!highlights.length)return null;
  return <section className="detail-section property-highlights" aria-labelledby="property-highlights-title">
    <h2 id="property-highlights-title">{copy[lang].highlights}</h2>
    <ul>{highlights.map(({id,title,detail,icon})=>{
      const Icon=highlightIcons[icon];
      return <li key={id}><Icon aria-hidden="true"/><div><strong>{title}</strong>{detail!==title&&<span>{detail}</span>}</div></li>;
    })}</ul>
  </section>;
}

export function PropertyDetails({item,lang,facts,section='all'}:{item:Listing;lang:Language;facts:string[][];section?:'all'|'main'|'location'|'inclusions'}) {
  const c=copy[lang];
  const groups=propertyFeatureGroups(listingDetailFeatures(item,lang),lang).filter(group=>
    section==='all'||(section==='main'?!['location','inclusions'].includes(group.id):group.id===section));
  if(!groups.length&&!facts.length)return null;
  return <div className="property-specifications">
    {!!facts.length&&<section className="detail-section property-specification">
      <h2>{c.details}</h2>
      <dl className="detail-facts">{facts.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </section>}
    {groups.map(group=>{
      const dimensionalRows=group.id==='rooms'?group.entries.flatMap(feature=>roomDimensions(feature.value[lang])):[];
      const features=group.id==='rooms'?group.entries.filter(feature=>!roomDimensions(feature.value[lang]).length):group.entries;
      return <section className="detail-section property-specification" key={group.id}>
        <h2>{group.title}</h2>
        {!!dimensionalRows.length&&<div className="property-room-table">
          <table><thead><tr><th scope="col">{c.room}</th><th scope="col">{c.dimensions}</th></tr></thead>
            <tbody>{dimensionalRows.map(({room,dimensions},index)=><tr key={room+index}><th scope="row">{room}</th><td>{dimensions}</td></tr>)}</tbody>
          </table>
        </div>}
        {!!features.length&&<dl className="detail-facts">{features.map(feature=><div key={feature.key}><dt>{feature.label[lang]}</dt><dd>{feature.value[lang]}</dd></div>)}</dl>}
      </section>;
    })}
  </div>;
}

export function PropertyDocumentRequest({item,lang}:{item:Listing;lang:Language}) {
  if(!item.real)return null;
  const c=propertyDetailCopy[lang];
  return <section className="detail-section property-document-request">
    <h2>{c.documents}</h2><p>{c.intro}</p>
    <a className="contact-viewing" href={`#acheter?listing=${encodeURIComponent(item.reference||item.id)}&intent=documents`}>{c.documents}</a>
  </section>;
}
