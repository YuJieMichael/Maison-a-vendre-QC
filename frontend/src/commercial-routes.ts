import type {SeoLanguage} from './seo.ts';

export const commercialHubPath = (language: SeoLanguage) => `/${language}/commercial/`;
export const commercialPath = (language: SeoLanguage, slug: string) => commercialHubPath(language)+(slug?slug+'/':'');
export const commercialEnquiryTypes = ['hotel-motel','daycare','business','commercial','plex','land'] as const;
export type CommercialEnquiryType = typeof commercialEnquiryTypes[number];

export function isCommercialEnquiryType(type: string): type is CommercialEnquiryType {
  return commercialEnquiryTypes.some(value=>value===type);
}
