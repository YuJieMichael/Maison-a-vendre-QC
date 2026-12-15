export const productionOrigin: string;
export const seoLanguages: readonly ['en','fr','zh'];
export function languageTag(language: 'en' | 'fr' | 'zh'): 'en-CA' | 'fr-CA' | 'zh-Hans';
export function hasSearchFilters(params: URLSearchParams, routeKeys?: readonly string[]): boolean;
export function isCataloguePath(pathname: string): boolean;
