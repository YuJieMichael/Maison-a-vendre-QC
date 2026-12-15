import {daycareTransactionFacts, commercialSummaryCopy} from './commercial-summary.ts';
import {commercialScopeOptions, commercialIntakeCopy} from './commercial-listing-copy.ts';
import {daycareLabels} from './property-categories.ts';
import {listingsCopy} from './listings-copy.ts';
import {compactCity, propertyPlace, hotelGuestRooms} from './seo.ts';
import type {Listing} from './listings-data';
import type {Language} from './seller-copy';

const copy = {
  en: {sale:'For sale', rent:'For rent', both:'Sale or rent', unknown:'Price to confirm', month:'/month', places:'parking spaces', parking:'Parking', street:'Street parking', year:'Built', units:'units', zoning:'Zoning', services:'Services', acquisition:'Acquisition', lot:'Lot area', unavailable:'Photo unavailable'},
  fr: {sale:'À vendre', rent:'À louer', both:'Vente ou location', unknown:'Prix à confirmer', month:'/mois', places:'places de stationnement', parking:'Stationnement', street:'Stationnement sur rue', year:'Construit en', units:'unités', zoning:'Zonage', services:'Services', acquisition:'Acquisition', lot:'Terrain', unavailable:'Photo non disponible'},
  zh: {sale:'出售', rent:'出租', both:'出售或出租', unknown:'价格待确认', month:'/月', places:'个车位', parking:'设有停车位', street:'路边停车', year:'建于', units:'个单元', zoning:'土地用途', services:'市政服务', acquisition:'收购方式', lot:'土地面积', unavailable:'暂无照片'},
};

const locationPlaceholders = new Set(['Address not disclosed', 'Adresse non publiée', '地址未公开', 'Address to confirm', 'Adresse à confirmer', '地址待确认']);
const illustration = {en:'Illustration', fr:'Illustration', zh:'示意图'};
export const listingIllustrationLabel = illustration;
export const listingPhotoWithheld = {en:'Property photos are not published.',fr:'Les photos de la propriété ne sont pas publiées.',zh:'未公开该房源的实拍照片。'};
export const montesorriIllustration = '/illustrations/montesorri-daycare.jpg';
const legacyIllustrations = new Set(['/centris/24374381/001.webp', '/centris/12473300/001.webp']);
const clean = (value?: string) => value?.replace(/\s+/g, ' ').trim() || '';
const folded = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export type ListingCardMedia = 'photo' | 'illustration' | 'confidential' | 'missing';
export type ListingCardFact = {
  icon: 'beds' | 'baths' | 'area' | 'parking' | 'hotel' | 'business' | 'capacity' | 'subsidy' | 'building' | 'land' | 'services' | 'calendar';
  text: string;
};

export function listingIllustration(item: Pick<Listing,'reference'|'type'|'confidential'>) {
  // This supplied illustration is public. The listing's own media stays private.
  return item.reference === '100047' && item.type === 'daycare' && item.confidential ? montesorriIllustration : undefined;
}

export function listingCardMedia(item: Pick<Listing,'reference'|'type'|'confidential'|'source'|'image'|'real'>): ListingCardMedia {
  if (listingIllustration(item)) return 'illustration';
  if (item.confidential) return 'confidential';
  const path = item.image?.split('?')[0];
  if (!path || path.endsWith('/propriete-en-vente-hero.png')) return 'missing';
  if (item.source?.placeholder || item.real !== true || legacyIllustrations.has(path)) return 'illustration';
  return 'photo';
}

export function listingCardContent(item: Listing, lang: Language, rentalSearch = false) {
  const t = copy[lang], c = listingsCopy[lang];
  const locale = lang === 'zh' ? 'zh-CN' : `${lang}-CA`;
  const integer = new Intl.NumberFormat(locale, {maximumFractionDigits: 0});
  const areaFormat = new Intl.NumberFormat(locale, {maximumFractionDigits: 2});
  const feature = (...keys: string[]) => {
    for (const key of keys) {
      const value = clean(item.features?.find(f => f.key === key)?.value[lang]);
      if (value) return value;
    }
    return '';
  };
  const category = feature('Genre de commerce','businessType','businessCategory')
    .replace(/^(motel)\s*,\s*(?:h[oô]tel\s*\/\s*motel)$/i, '$1');
  const city = clean(item.city);
  const municipality = compactCity(city);
  const type = c.types[item.type];
  let title = propertyPlace(lang, item);
  const typePrefix = title.match(/^(.+?)\s+·\s+(.*)$/);
  if (typePrefix && folded(typePrefix[1]).startsWith(folded(type)) &&
      /(?:a vendre|a louer|for sale|for rent|出售|出租)/.test(folded(typePrefix[1]))) {
    title = typePrefix[2];
  }
  // Remove a city suffix only when it matches the supplied location and has a separator.
  for (const place of [city, municipality]) {
    if (!place) continue;
    if (folded(title) === folded(place)) { title = ''; break; }
    const tail = title.slice(-place.length), start = title.slice(0, -place.length);
    if (folded(tail) === folded(place) && /[,，·]\s*$/.test(start)) {
      title = start.replace(/[,，·]\s*$/, '').trim();
      break;
    }
  }
  if (!title || locationPlaceholders.has(title)) title = category || type;
  const rent = item.transaction === 'rent' || (item.transaction === 'sale-rent' && rentalSearch);
  const amount = item.transaction === 'sale-rent' && rentalSearch ? item.rentPrice : item.price;
  const hasPrice = typeof amount === 'number' && Number.isFinite(amount) && amount > 0;
  const price = hasPrice
    ? new Intl.NumberFormat(locale, {style:'currency', currency:'CAD', maximumFractionDigits:0}).format(amount)
    : t.unknown;

  const facts: ListingCardFact[] = [];
  const add = (icon: ListingCardFact['icon'], text?: string) => {
    if (text && folded(text) !== folded(title) && !facts.some(f => folded(f.text) === folded(text))) facts.push({icon,text});
  };
  const label = (name: string, value: string) => value ? `${name}${lang === 'zh' ? '：' : ': '}${value}` : '';
  const area = (value: number | null | undefined) => typeof value === 'number' && value > 0
    ? `${areaFormat.format(value)} ${c.sqft}` : '';
  const scope = item.commercial?.scope ? commercialScopeOptions(lang,item.transaction)[item.commercial.scope] : '';

  switch (item.type) {
    case 'house':
    case 'condo':
    case 'plex': {
      if (item.beds != null) add('beds', lang === 'zh' ? `${item.beds}间卧室` : `${item.beds} ${lang === 'fr' ? (item.beds === 1 ? 'chambre' : 'chambres') : (item.beds === 1 ? 'bed' : 'beds')}`);
      if (item.baths != null) add('baths', lang === 'zh' ? `${item.baths}间浴室` : `${item.baths} ${lang === 'fr' ? (item.baths === 1 ? 'salle de bain' : 'salles de bain') : (item.baths === 1 ? 'bath' : 'baths')}`);
      add('area', area(item.area) || label(t.lot, area(item.lotArea)));
      const parking = item.parkingSpaces && item.parkingSpaces > 0
        ? `${integer.format(item.parkingSpaces)} ${item.parkingSpaces === 1 && lang !== 'zh' ? (lang === 'en' ? 'parking space' : 'place de stationnement') : t.places}`
        : item.parking ? t.parking : item.streetParking ? t.street : '';
      add('parking', parking || feature('Stationnement total', 'parkingDetail'));
      break;
    }
    case 'hotel-motel': {
      add('hotel', hotelGuestRooms(lang, item)?.summary);
      add('business', category);
      add('building', scope || feature('transactionStructure', 'ownerHome', 'commercialAreaPublished', 'Superficie commerciale disponible'));
      break;
    }
    case 'daycare': {
      const detail = daycareTransactionFacts(item, lang), labels = commercialSummaryCopy[lang];
      add('capacity', label(labels.capacity, detail.capacity));
      add('subsidy', item.daycareSubsidy ? daycareLabels[lang][item.daycareSubsidy] : '');
      add('building', label(labels.building, detail.building));
      break;
    }
    case 'business':
    case 'commercial':
      add('business', category);
      add('building', scope || label(t.acquisition, feature('transactionStructure')));
      add('area', area(item.area) || feature('commercialAreaPublished', 'Superficie commerciale disponible'));
      break;
    case 'land':
      add('area', area(item.lotArea) || feature('Superficie du terrain') || area(item.area));
      add('land', label(t.zoning, feature('Zonage', 'zoning', 'zone')));
      add('services', label(t.services, feature('municipalServices', 'services', 'Services municipaux', 'waterSupply', 'sewer')));
      break;
  }
  return {
    title, city, postal: clean(item.postal), type,
    transaction: rent ? t.rent : item.transaction === 'sale-rent' && !hasPrice ? t.both : t.sale,
    price, suffix: hasPrice && rent ? t.month : '', priceKnown: hasPrice, facts,
    missingDisclosure: t.unavailable,
    disclosure: {
      photo: '',
      confidential: commercialIntakeCopy[lang].withheld,
      illustration: illustration[lang],
      missing: t.unavailable,
    }[listingCardMedia(item)],
  };
}
