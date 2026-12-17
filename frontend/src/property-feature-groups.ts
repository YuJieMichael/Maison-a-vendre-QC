import type {ListingFeature} from './listings-data';
import type {Language} from './seller-copy';
import {publicPropertyFeatures} from './lib/public-property-copy.ts';

const groupDefinitions = [
  {id:'interior', title:{fr:'Intérieur et équipements',en:'Interior and amenities',zh:'室内与配套'}, pattern:/flooring|plancher|kitchen|cuisine|basement|sous.sol|heating|chauffage|climatisation|airConditioning|amenities|équipements|systems|facilities|storage|foyer|ceiling/i},
  {id:'exterior', title:{fr:'Extérieur et stationnement',en:'Exterior and parking',zh:'室外与停车'}, pattern:/parking|stationnement|pool|piscine|garage|balcon|deck|terrace|terrasse|backyard|outside|outdoor/i},
  {id:'rooms', title:{fr:'Pièces et dimensions',en:'Rooms and dimensions',zh:'房间及尺寸'}, pattern:/^(?:rooms?|roomDimensions|dimensions|pièces|pieces)$/i},
  {id:'building', title:{fr:'Bâtiment et terrain',en:'Building and lot',zh:'建筑与土地'}, pattern:/year|année de construction|constructionYear|building|bâtiment|roof|toiture|foundation|fondation|^lot|superficie du terrain|^zonage|^zone$|^services$|occupation|emménagement|occupancy|^type de copropriété/i},
  {id:'location', title:{fr:'Quartier et proximité',en:'Neighbourhood and nearby places',zh:'社区与周边'}, pattern:/neighbourhood|proximity|proximité|quartier/i},
  {id:'inclusions', title:{fr:'Inclusions et exclusions',en:'Inclusions and exclusions',zh:'包含与不包含项目'}, pattern:/^(?:inclusions?|exclusions?)$/i},
  {id:'additional', title:{fr:'Autres renseignements',en:'Additional information',zh:'其他信息'}, pattern:/renovat|rénovat|disclosure|divulgation|garantie|warranty/i},
] as const;

const missing = /^(?:à confirmer|to confirm|unknown|not published|n\/?a|non (?:publié|disponible)|待确认|待核实|未公开|待经纪确认)[.!。]?$/i;
export function roomCount(features:ListingFeature[]|undefined,lang:Language) {
  const value=features?.find(feature=>/^rooms?$|^(?:pièces|pieces)$/i.test(feature.key))?.value[lang]?.trim()||'';
  const count=/^(\d{1,3})(?:\s*(?:rooms?|pièces?|个房间|间房))?$/iu.exec(value)?.[1];
  return count && Number(count)>0 ? Number(count) : null;
}

export function detailFeatures(features:ListingFeature[]|undefined,lang:Language,{hasParking,hasLot}: {hasParking?:boolean;hasLot?:boolean} = {}) {
  const seen=new Set<string>();
  const total=roomCount(features,lang);
  return publicPropertyFeatures(features).filter(feature=>{
    const label=feature.label[lang]?.trim(), value=feature.value[lang]?.trim();
    if (!label || !value || missing.test(value) || ['guestRooms','capacity','Genre de commerce'].includes(feature.key)) return false;
    if (total && /^(?:rooms?|pièces|pieces)$/i.test(feature.key)) return false;
    if (hasParking && /^(?:parking|parkingSpaces|Stationnement total)$/i.test(feature.key)) return false;
    if (hasLot && /^(?:lotArea|Superficie du terrain)$/i.test(feature.key)) return false;
    const signature=(label+' '+value).toLocaleLowerCase();
    if(seen.has(signature))return false;
    seen.add(signature);
    return true;
  });
}

export function propertyFeatureGroups(features:ListingFeature[],lang:Language) {
  const grouped=new Map<string,ListingFeature[]>();
  for(const feature of features) {
    const id=groupDefinitions.find(group=>group.pattern.test(feature.key))?.id||'features';
    const entries=grouped.get(id)||[];
    entries.push(feature);
    grouped.set(id,entries);
  }
  const definitions=[{id:'features',title:{fr:'Caractéristiques',en:'Key features',zh:'主要特点'}},...groupDefinitions];
  return definitions.flatMap(group=>{
    const entries=grouped.get(group.id);
    return entries?.length?[{id:group.id,title:group.title[lang],entries}]:[];
  });
}

/** A table is safe only when each row has an explicit room label and dimensions. */
export function roomDimensions(value:string) {
  const rows=value.trim().split(/\r?\n/).filter(Boolean).map(line=>{
    const row=/^([^:：\t]{1,80})[:：\t]\s*(.+)$/u.exec(line.trim());
    if(!row||!/\d.*(?:×|\bx\b|\d\s*x\s*\d).*\d/iu.test(row[2]))return null;
    return {room:row[1].trim(),dimensions:row[2].trim()};
  });
  return rows.length&&rows.every(row=>row!==null)?rows:[];
}
