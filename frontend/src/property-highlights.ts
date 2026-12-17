import type {ListingFeature} from './listings-data';
import type {Language} from './seller-copy';

const topics = [
  {icon:'comfort',pattern:/climatisation|air.condition|chauffage|heating|heatPump|climate|systems|ceiling|foyer/i},
  {icon:'outdoor',pattern:/piscine|pool|balcon|terrasse|terrace|outside|outdoor|garden|jardin/i},
  {icon:'building',pattern:/garage|heatedParking|hotelAmenities|facilities|equipments?|équipements|amenities|ownerHome|indoor|storage|kitchen|cuisine/i},
  {icon:'land',pattern:/zonage|zoning|^zone$|services|utilities|access|superficie commerciale disponible|commercialAreaPublished/i},
  {icon:'location',pattern:/proximité|proximity|nearby|neighbourhood|quartier/i},
] as const;

export function propertyHighlights(features:ListingFeature[],lang:Language) {
  return features.flatMap(feature=>{
    const topic=topics.find(topic=>topic.pattern.test(feature.key));
    const title=feature.label[lang]?.trim(), detail=feature.value[lang]?.trim();
    if(!topic||!title||!detail||detail.length>125||/^(?:non|no|none|aucun(?:e)?|false|无|没有)\.?$/iu.test(detail))return [];
    return [{id:feature.key,title,detail,icon:topic.icon}];
  }).slice(0,8);
}
