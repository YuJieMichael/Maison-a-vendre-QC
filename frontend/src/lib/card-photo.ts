import importVariants from '../imported-photo-variants.json' with {type:'json'};
import photoVersions from '../photo-versions.json' with {type:'json'};

type ImportedVariant = {version:string;width:number;height:number;variants:{url:string;width:number}[]};
const imported=importVariants as Record<string,ImportedVariant>;

export function versionedListingPhoto(path:string){
  const version=(photoVersions as Record<string,string>)[path]??imported[path]?.version;
  return version?`${path}?v=${version}`:path;
}

// Imported cover photos have a 640 px thumbnail beside them (scripts/make-photo-thumbnails.mjs).
const cover=/^(\/centris\/\d{7,8}\/001)\.webp(\?v=[a-f0-9]{12})?$/;

// Exact source URLs keep these derivatives tied to the reviewed photo. An
// updated catalogue photo adds a version query and falls back to its new source.
const curatedVariants:Record<string,string> = {
  '/centris/17908403/001.webp': '17908403-001-768w-8b32ba401aeb.webp 768w, /listing-media/17908403-001-960w-b85d23550759.webp 960w',
  '/centris/14236984/001.webp': '14236984-001-768w-f37acef335cc.webp 768w, /listing-media/14236984-001-960w-02deab3de618.webp 960w',
  '/centris/27905590/001.webp': '27905590-001-768w-97b25bd6517b.webp 768w, /listing-media/27905590-001-960w-80fe82905149.webp 960w',
  '/centris/23484515/001.webp': '23484515-001-768w-60d5cfb4371a.webp 768w, /listing-media/23484515-001-960w-ae3a6b81d2e2.webp 960w',
  '/centris/19489343/001.webp': '19489343-001-768w-0954a2dcdcb7.webp 768w, /listing-media/19489343-001-960w-6a87269d868e.webp 960w',
  '/centris/28004437/001.webp': '28004437-001-768w-d77e7b85c245.webp 768w, /listing-media/28004437-001-960w-729243ac510a.webp 960w',
  '/centris/24397299/001.webp?v=327e0ac89e02': '24397299-001-768w-be4b4cdd8ad4.webp 768w, /listing-media/24397299-001-960w-2edc47f39619.webp 960w',
  '/centris/19192949/001.webp?v=f18bed84c3b5': '19192949-001-768w-951426f4e556.webp 768w, /listing-media/19192949-001-960w-623df9c8af7d.webp 960w',
  '/centris/13008638/001.webp': '13008638-001-768w-11c507be2372.webp 768w, /listing-media/13008638-001-828w-907a946ab327.webp 828w, /listing-media/13008638-001-960w-36bf472f0a99.webp 960w, /listing-media/13008638-001-1080w-420546420bf0.webp 1080w',
  '/centris/13008638/002.webp': '13008638-002-768w-c868d314daac.webp 768w',
  '/centris/13008638/003.webp': '13008638-003-768w-4d3cf21aa04c.webp 768w',
  '/centris/11203229/001.webp': '11203229-001-768w-17de93c1a576.webp 768w',
  '/centris/11809271/001.webp': '11809271-001-768w-8538e919ca9c.webp 768w',
  '/centris/22331551/054.webp': '22331551-054-768w-81a41cae800d.webp 768w',
  '/centris/27777524/001.webp': '27777524-001-768w-7cf3f853bb7d.webp 768w',
  '/centris/14236984/003.webp': '14236984-003-768w-134e8a13c4e8.webp 768w',
  '/centris/15262438/001.webp': '15262438-001-768w-977a8591e085.webp 768w',
  '/centris/24374381/001.webp': '24374381-001-768w-764a311b9895.webp 768w',
  '/illustrations/montesorri-daycare.jpg': 'montesorri-daycare-768w-6361f168d9e7.webp 768w',
};
const fullWidths:Record<string,number> = {
  '/centris/11203229/001.webp':1600,
  '/illustrations/montesorri-daycare.jpg':1200,
};

/** Responsive sources shared by the static HTML and live listing components. */
export function cardPhotoSources(src:string,sizes:string):{srcSet?:string;sizes?:string}{
  const [path,query]=src.split('?');
  const generated=imported[path];
  if(generated&&query===`v=${generated.version}`){
    if(!generated.variants.length)return {};
    const sources=generated.variants.map(variant=>`${variant.url} ${variant.width}w`);
    sources.push(`${src} ${generated.width}w`);
    return {srcSet:sources.join(', '),sizes};
  }
  const match=cover.exec(src);
  const variant=curatedVariants[src];
  if(!match&&!variant)return {};
  const sources=[];
  if(src==='/centris/13008638/001.webp')sources.push('/listing-media/13008638-001-480w-e2fc3d4b3671.webp 480w');
  if(match)sources.push(`${match[1]}-640w.webp${match[2]||''} 640w`);
  if(variant)sources.push('/listing-media/'+variant);
  sources.push(src+' '+(fullWidths[src.split('?')[0]]||1260)+'w');
  return {srcSet:sources.join(', '),sizes};
}

export function homeBackdropSources(src:string){
  return cardPhotoSources(src,homePhotoSizes);
}

export function listingPhotoDimensions(src:string):{width?:number;height?:number}{
  const [path,query]=src.split('?');
  const generated=imported[path];
  if(generated&&query===`v=${generated.version}`)return {width:generated.width,height:generated.height};
  return src==='/centris/13008638/001.webp'?{width:1260,height:706}:{};
}

/** If the thumbnail is missing, show the full photo instead of an error. Returns true when it switched. */
export function fallBackToFullPhoto(image:HTMLImageElement,src:string){
  if(!image.getAttribute('srcset'))return false;
  image.removeAttribute('srcset');image.removeAttribute('sizes');image.src=src;
  return true;
}

/** Retain the picture's media condition if a responsive derivative fails. */
export function fallBackToFullPicturePhoto(image:HTMLImageElement,src:string){
  const source=image.previousElementSibling;
  if(!(source instanceof HTMLSourceElement)||source.srcset===src)return false;
  source.srcset=src;
  return true;
}

// Card widths: two columns on phones, about 300 px on wider screens.
export const cardSizes='(max-width: 600px) 92vw, 370px';
export function galleryPhotoSizes(count:number) {
  if(count<2)return '(max-width: 82rem) calc(100vw - 32px), 78rem';
  const mobile='(max-width: 480px) calc(100vw - 32px), ';
  return mobile+(count<4?'(max-width: 82rem) 63vw, 830px':'(max-width: 760px) 62vw, (max-width: 82rem) 47vw, 625px');
}
export const homeRentalSizes='(max-width: 600px) calc(100vw - 20px), (max-width: 820px) 46vw, (max-width: 96rem) 31vw, 464px';
export const homePhotoSizes='(max-width: 820px) 94vw, (max-width: 96rem) 44vw, 42rem';
export const desktopHomePhotoMedia='(width > 600px)';
export const mobileRentalPhotoMedia='(width <= 600px)';
