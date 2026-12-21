// @vitest-environment jsdom
import {expect,it} from 'vitest';
import {cardPhotoSources,cardSizes,fallBackToFullPhoto} from '../src/lib/card-photo';

it('offers the 640 px thumbnail for imported cover photos only',()=>{
  expect(cardPhotoSources('/centris/19078347/001.webp',cardSizes)).toEqual({srcSet:'/centris/19078347/001-640w.webp 640w, /centris/19078347/001.webp 1260w',sizes:cardSizes});
  for(const src of ['/centris/19078347/002.webp','https://example.supabase.co/storage/v1/object/sign/photo.jpg?token=x','/propriete-en-vente-hero.png'])expect(cardPhotoSources(src,cardSizes)).toEqual({});
});

it('switches to the full photo once when a thumbnail is missing',()=>{
  const image=document.createElement('img');
  image.setAttribute('srcset','/centris/19078347/001-640w.webp 640w, /centris/19078347/001.webp 1260w');image.setAttribute('sizes',cardSizes);
  expect(fallBackToFullPhoto(image,'/centris/19078347/001.webp')).toBe(true);
  expect(image.hasAttribute('srcset')).toBe(false);expect(image.getAttribute('src')).toBe('/centris/19078347/001.webp');
  expect(fallBackToFullPhoto(image,'/centris/19078347/001.webp')).toBe(false);
});

it('refreshes both responsive cover sizes with the reviewed content version',()=>{
  const src='/centris/24397299/001.webp?v=1234abcdef56';
  expect(cardPhotoSources(src,cardSizes)).toEqual({srcSet:'/centris/24397299/001-640w.webp?v=1234abcdef56 640w, '+src+' 1260w',sizes:cardSizes});
  for(const url of ['/centris/24397299/001.webp?v=unreviewed','/centris/24397299/001.webp?token=private','https://photos.test/001.webp?v=1234abcdef56'])expect(cardPhotoSources(url,cardSizes)).toEqual({});
});

it('selects content-addressed intermediate covers for high-DPR card and gallery sizes',()=>{
  const versioned='/centris/19192949/001.webp?v=f18bed84c3b5';
  expect(cardPhotoSources(versioned,cardSizes).srcSet).toContain('/listing-media/19192949-001-768w-951426f4e556.webp 768w');
  expect(cardPhotoSources(versioned,cardSizes).srcSet).toContain('/listing-media/19192949-001-960w-623df9c8af7d.webp 960w');
  expect(cardPhotoSources('/centris/19192949/001.webp?v=0123456789ab',cardSizes).srcSet).not.toContain('/listing-media/');
  expect(cardPhotoSources('/centris/27905590/001.webp',cardSizes).srcSet).toContain('/listing-media/27905590-001-768w-97b25bd6517b.webp 768w');
});
