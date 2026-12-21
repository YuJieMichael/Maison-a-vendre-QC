export const homeLatestListingLimit = 8;
export type HomeTransaction = '' | 'rent' | 'sale';
export const homeSaleBrowseLabel = {en:'Browse properties for sale',fr:'Voir les propriétés à vendre',zh:'浏览在售房源'};

type LatestListing = {
  reference?: string;
  title?: string;
  city?: string;
  type?: string;
  transaction?: string;
  image?: string;
  source?: {id?: string; placeholder?: boolean};
};

export function selectHomeLatestListings<T extends LatestListing>(newestFirst: readonly T[]): T[] {
  const selected: T[] = [];
  const seen = new Set<string>();
  const normalize = (text?: string) => text?.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase() || '';
  for (const item of newestFirst) {
    // Prefer the following listing when the Mont-Tremblant hotel would fill the final slot.
    if (selected.length === homeLatestListingLimit - 1 && item.reference === '100045') continue;
    const transaction = item.transaction || 'sale';
    const address = normalize(item.title);
    const city = normalize(item.city);
    const photo = item.image?.split('?')[0];
    const keys: string[] = [];
    if (item.source?.id) keys.push(JSON.stringify(['source', item.source.id, transaction]));
    // An imported listing and an owner repost may share the same numbered address and cover.
    if (!item.source?.placeholder && city && /^\d/.test(address) && photo?.startsWith('/centris/')) {
      keys.push(JSON.stringify(['address', address, city, item.type, transaction, photo]));
    }
    if (keys.some(key => seen.has(key))) continue;
    for (const key of keys) seen.add(key);
    selected.push(item);
    if (selected.length === homeLatestListingLimit) break;
  }
  return selected;
}

export function isRental(item: {transaction?: string}) {
  return item.transaction === 'rent' || item.transaction === 'sale-rent';
}

export function matchesHomeTransaction(item: {transaction?: string}, transaction: HomeTransaction) {
  return transaction === 'rent' ? isRental(item) : transaction !== 'sale' || item.transaction !== 'rent';
}

export function selectFeaturedRentals<T extends LatestListing>(items: readonly T[]): T[] {
  return selectHomeLatestListings(items.filter(isRental)).slice(0, 3);
}

export const homeSearchIntro = {
  en:'Explore homes, condos, land and commercial properties for sale or rent across Québec.',
  fr:'Explorez les maisons, condos, terrains et propriétés commerciales à vendre ou à louer partout au Québec.',
  zh:'浏览魁北克各地出售或出租的独立屋、公寓、土地及商业地产。',
};

export const homeSaleTitle = {en:'Properties for sale',fr:'Propriétés à vendre',zh:'出售房源'};

export const homeRentalCopy = {
  en: {navigation:'Rent', title:'Properties for rent', browse:'View all', empty:'No rentals are currently listed.'},
  fr: {navigation:'Louer', title:'Propriétés à louer', browse:'Tout voir', empty:'Aucune propriété à louer pour le moment.'},
  zh: {navigation:'租房', title:'出租房源', browse:'查看全部出租房源', empty:'目前暂无出租房源。'},
};

export const homeLifestyleTitle = {
  en: 'Find your place in Québec.',
  fr: 'Trouvez votre place au Québec.',
  zh: '在魁北克，找到适合您的地方。',
};

const heroCovers = new Map([
  ['100036','/centris/14236984/003.webp'],
  ['100025','/centris/11809271/001.webp'],
  ['100049','/centris/22331551/054.webp'],
  ['100001','/centris/19489343/002.webp'],
  ['100007','/centris/11203229/003.webp'],
  ['100042','/centris/17908403/002.webp'],
  ['100048','/centris/15262438/001.webp'],
  ['100050','/centris/13008638/003.webp'],
]);

type HeroListing = LatestListing & {confidential?: boolean; photos?: readonly string[]};

/** Use a selected photo only while it remains in that listing's published gallery. */
export function homeHeroCover(item: HeroListing) {
  const preferred = item.reference && heroCovers.get(item.reference);
  return (preferred && item.photos?.find(src=>src.split('?')[0]===preferred)) || item.image;
}

export function homeCover(image:string, photos:readonly string[] = []) {
  return photos.find(src=>src.split('?')[0]==='/centris/13008638/003.webp') ?? image;
}

export function selectHomeHeroListings<T extends HeroListing>(items: readonly T[]): T[] {
  const eligible=items.filter(item=>['house','condo','plex'].includes(item.type ?? '')
    && item.image && !item.source?.placeholder && !item.confidential);
  const curated=[...heroCovers.keys()].flatMap(reference=>{
    const match=eligible.find(item=>item.reference===reference);
    return match ? [match] : [];
  });
  const selected:T[]=[];
  const seen=new Set<string>();
  for(const item of [...curated,...eligible]){
    const photo=item.image!.split('?')[0];
    if(seen.has(photo)) continue;
    seen.add(photo);
    selected.push(item);
    if(selected.length===heroCovers.size) break;
  }
  return selected;
}
