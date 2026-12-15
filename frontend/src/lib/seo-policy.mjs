export const productionOrigin = 'https://maisonavendreqc.ca';
export const seoLanguages = ['en','fr','zh'];
export const languageTag = language => language === 'zh' ? 'zh-Hans' : language === 'fr' ? 'fr-CA' : 'en-CA';

export function hasSearchFilters(params, routeKeys = []) {
  return [...params].some(([key,value]) => value && !routeKeys.includes(key) &&
    !/^(utm_|gclid$|gbraid$|wbraid$|fbclid$|msclkid$)/i.test(key));
}

export function isCataloguePath(pathname) {
  return /^\/(?:fr|en|zh)\/proprietes(?:\/(?:ville\/[a-z\d-]+|hotels-motels|garderies|terrains|entreprises))?\/?$/.test(pathname);
}
