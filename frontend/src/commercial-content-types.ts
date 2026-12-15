import type {SeoLanguage} from './seo.ts';
import type {CommercialEnquiryType} from './commercial-routes.ts';

export const commercialSources = {
  diligence:'https://www.bdc.ca/en/articles-tools/start-buy-business/buy-business/buying-business-conducting-due-diligence',
  purchase:'https://www.bdc.ca/en/articles-tools/start-buy-business/buy-business/due-diligence-valuation',
  lodging:'https://www.quebec.ca/tourisme-loisirs-sport/hebergement-touristique/enregistrement',
  food:'https://www.quebec.ca/entreprises-et-travailleurs-autonomes/industries/industrie-bioalimentaire/permis-alimentaires/permis-restauration-vente-detail',
  foodMetrics:'https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=2110017101',
  childcare:'https://www.quebec.ca/famille-et-soutien-aux-personnes/enfance/garderies-et-services-de-garde/reseau/developpement-reseau/ouverture-service-de-garde',
  childcareTypes:'https://www.quebec.ca/famille-et-soutien-aux-personnes/enfance/garderies-et-services-de-garde/types-services-garde',
  lodgingMetrics:'https://www.costar.com/en-gb/gbr/products/str-benchmark/resources/faqs',
  laurentides:'https://www.quebec.ca/gouvernement/portrait-quebec/geographie-territoire/regions-administratives/laurentides',
  zoning:'https://www.quebec.ca/habitation-territoire/amenagement-developpement-territoires/amenagement-territoire/guide-prise-decision-urbanisme/reglementation/reglement-usages-conditionnels',
} as const;

export const commercialSelections = ['hotels','motels','restaurants','laurentides-lodging','commercial-land'] as const;
export type CommercialSelection = typeof commercialSelections[number];
export type CommercialSector = 'all'|CommercialEnquiryType|'restaurant';
type Edition = {
  slug: string;
  title: string;
  intro: string;
  sections: readonly (readonly [heading: string, text: string, checklist?: readonly string[]])[];
};
export type CommercialPage = {
  id: string;
  intent: string;
  sector: CommercialSector;
  kind: 'hub'|'collection'|'guide'|'seller'|'tool';
  related: readonly string[];
  resources?: readonly string[];
  sources: readonly (keyof typeof commercialSources)[];
  geography?: 'laurentides';
  inventory?: {selection:CommercialSelection;minimum:number};
  enquiry?: CommercialEnquiryType;
  existingCategory?: 'hotel-motel'|'daycare'|'business'|'land';
  updated: string;
  review: 'editorial-ready'|'specialist-review';
  editions: Record<SeoLanguage,Edition>;
};
