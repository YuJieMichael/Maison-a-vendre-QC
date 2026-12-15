import type {Listing,ListingFeature} from '../listings-data';

// Published asking prices stay visible. Assessments, taxes and recurring costs
// belong in the documents reviewed with the team, including in long descriptions.
const costDetail = /\b(?:tax(?:e|es|ation)?|assessment|valuation|valuations|fees?|expenses?|operating costs?|maintenance costs?|insurance premiums?|GST|QST|TPS|TVQ)\b|évaluations?|frais|dépenses|charges de copropriété|co[ûu]ts|估值|估价|评估值|税|费用|物业费|管理费|支出|成本/iu;

export function isPropertyCostDetail(text:string):boolean {
  return costDetail.test(text);
}

export function publicPropertyDescription(text:string|undefined):string {
  return (text||'').replace(/[^\S\r\n]*\u2014[^\S\r\n]*/g, ' · ').split(/\n\s*\n/).map(paragraph=>(paragraph.match(/.*?[。！？](?:\s*|$)|.*?[.!?](?=\s|$)(?:\s*|$)|.+$/gu)||[])
    .filter(sentence=>!isPropertyCostDetail(sentence)).join('').trim()).filter(Boolean).join('\n\n');
}

export function publicPropertyFeatures(features:ListingFeature[]|undefined):ListingFeature[] {
  return (features||[]).filter(feature=>!isPropertyCostDetail([feature.key,...Object.values(feature.label),...Object.values(feature.value)].join(' ')));
}

export function publicListingCopy<T extends Pick<Listing,'description'|'descriptionTranslations'|'features'>>(item:T):T {
  return {...item,description:publicPropertyDescription(item.description),
    ...(item.descriptionTranslations?{descriptionTranslations:Object.fromEntries(Object.entries(item.descriptionTranslations).map(([lang,text])=>[lang,publicPropertyDescription(text)]))}:{}),
    features:publicPropertyFeatures(item.features)} as T;
}
