import type {ListingFeature} from './listings-data';
import type {Language} from './seller-copy';
const groups = [
  {title:{fr:'Pièces et dimensions',en:'Rooms and dimensions',zh:'房间及尺寸'},pattern:/^(?:room|rooms|dimensions|pièces|pieces|roomDimensions)$/i},
  {title:{fr:'Équipements et commodités',en:'Equipment and amenities',zh:'设备与配套'},pattern:/^(?:parking|parkingSpaces|heating|chauffage|pool|Piscine|poolFromDescription|amenities|equipment|Équipements|Stationnement|appliances)$/i},
  {title:{fr:'Inclusions et exclusions',en:'Inclusions and exclusions',zh:'包含与不包含项目'},pattern:/^(?:inclusions?|exclusions?)$/i},
  {title:{fr:'Informations financières',en:'Financial information',zh:'财务信息'},pattern:/^(?:taxes|municipalTaxes|schoolTaxes|condoFees|revenue|rent|loyer)$/i},
  {title:{fr:'Informations sur le bâtiment',en:'Building information',zh:'建筑信息'},pattern:/^(?:year|Année de construction|constructionYear|building|roof|Toiture|foundation|Fondation)$/i},
  {title:{fr:'Quartier et proximité',en:'Neighbourhood and nearby places',zh:'社区与周边'},pattern:/^(?:neighbourhood|proximity|Proximité|Quartier)$/i},
];
export function propertyFeatureGroups(features:ListingFeature[],lang:Language) {
  const remaining=new Set(features);
  const result=groups.map(group=>{
    const entries=features.filter(feature=>group.pattern.test(feature.key));
    entries.forEach(feature=>remaining.delete(feature));
    return {title:group.title[lang],entries};
  }).filter(group=>group.entries.length);
  if(remaining.size) result.unshift({title:{fr:'Caractéristiques principales',en:'Key features',zh:'主要特点'}[lang],entries:[...remaining]});
  return result;
}
