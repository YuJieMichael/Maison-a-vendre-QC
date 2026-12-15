// @vitest-environment jsdom
import {act} from 'react';
import {createRoot} from 'react-dom/client';
import {afterEach, beforeEach, expect, it} from 'vitest';
import {PropertyCard} from '../src/listing-card';
import {listingCardContent, listingCardMedia, montesorriIllustration} from '../src/listing-card-data';
import type {Listing, ListingFeature} from '../src/listings-data';

const base: Listing = {
  id:'card-example', reference:'100999', type:'house', title:'42, Rue des Érables, Montréal',
  city:'Montréal', district:'', postal:'', aliases:'', price:585000, beds:3, baths:2,
  area:1450, parking:true, parkingSpaces:2, outdoor:null, real:true, mode:'owner',
  date:'2026-12-09', image:'/centris/27777524/001.webp',
};
const feature = (key:string, fr:string, en=fr, zh=fr):ListingFeature => ({key,label:{fr:key,en:key,zh:key},value:{fr,en,zh}});

let host: HTMLDivElement;
let root: ReturnType<typeof createRoot>;
beforeEach(()=>{
  Object.assign(globalThis,{IS_REACT_ACT_ENVIRONMENT:true});
  localStorage.clear();
  host=document.createElement('div');
  document.body.append(host);
  root=createRoot(host);
});
afterEach(async()=>{
  await act(async()=>root.unmount());
  host.remove();
});

it('uses the explicit monthly price, keeps the suffix separate and removes a duplicated city',()=>{
  const card=listingCardContent({...base,transaction:'sale-rent',rentPrice:2350},'fr',true);
  expect(card).toMatchObject({title:'42, Rue des Érables',city:'Montréal',suffix:'/mois',transaction:'À louer',priceKnown:true});
  expect(card.price.replace(/\s/g,'')).toBe('2350$');
  expect(listingCardContent({...base,transaction:'sale-rent'},'en',true)).toMatchObject({price:'Price to confirm',priceKnown:false,suffix:''});
  expect(card.facts.map(f=>f.icon)).toEqual(['beds','baths','area','parking']);
});

it('uses only the public facts that make sense for each business category',()=>{
  const hotel=listingCardContent({...base,type:'hotel-motel',features:[
    feature('guestRooms','17'),feature('Genre de commerce','Motel'),feature('transactionStructure','Vente d’actifs','Asset sale'),
  ]},'en');
  expect(hotel.facts.map(f=>f.text)).toEqual(['Guest rooms: 17','Motel','Asset sale']);
  const daycare=listingCardContent({...base,type:'daycare',daycareSubsidy:'subsidized',
    features:[feature('capacity','42'),feature('includedBuilding','Inclus','Included')]},'en');
  expect(daycare.facts.map(f=>f.text)).toEqual(['Advertised places: 42','Subsidized','Real estate included: Included']);
  const land=listingCardContent({...base,type:'land',lotArea:5500,features:[feature('Zonage','Résidentiel'),feature('municipalServices','Aqueduc')]},'fr');
  expect(land.facts.map(f=>f.icon)).toEqual(['area','land','services']);
  expect(listingCardContent({...base,type:'business',title:'Adresse non publiée',features:[feature('Genre de commerce','Restauration rapide')]},'fr').title).toBe('Restauration rapide');
});

it('keeps confidential photos hidden and describes the original illustrations in alt text',async()=>{
  await act(async()=>root.render(<PropertyCard item={{...base,confidential:true}} lang="fr"/>));
  expect(host.querySelector('img')).toBeNull();
  expect(host.querySelector('.listing-tile-placeholder')?.getAttribute('data-kind')).toBe('confidential');
  await act(async()=>root.render(<PropertyCard item={{...base,type:'daycare',reference:'100047',confidential:true}} lang="en"/>));
  expect(host.querySelector('img')?.getAttribute('src')).toBe(montesorriIllustration);
  expect(host.querySelector('img')?.alt).toBe('Illustration');
  expect(host.textContent).not.toContain('Illustration');
  for (const item of [
    {...base,type:'business' as const,image:'/centris/24374381/001.webp?v=browser-cache'},
    {...base,image:'/centris/12473300/001.webp'},
  ]){
    await act(async()=>root.render(<PropertyCard item={item} lang="fr"/>));
    expect(listingCardMedia(item)).toBe('illustration');
    expect(host.querySelector('img')?.getAttribute('src')).toBe(item.image);
    expect(host.querySelector('img')?.alt).toBe('Illustration');
  }
  const illustration = {...base,real:false,image:'/illustrative-hotel.webp'};
  await act(async()=>root.render(<PropertyCard item={illustration} lang="fr"/>));
  expect(host.querySelector('img')?.getAttribute('src')).toBe(illustration.image);
  expect(host.querySelector('img')?.alt).toBe('Illustration');
});

it('keeps the whole listing link and favorite as separate keyboard targets',async()=>{
  await act(async()=>root.render(<PropertyCard item={base} lang="en" query="?collection=saved"/>));
  const link=host.querySelector('a')!;
  const favorite=host.querySelector('button')!;
  expect(link.getAttribute('href')).toBe('/en/proprietes/100999/?collection=saved');
  expect(link.contains(favorite)).toBe(false);
  await act(async()=>favorite.click());
  expect(favorite.getAttribute('aria-pressed')).toBe('true');
  expect(host.querySelector('a')).toBe(link);
});

it.each([
  ['fr','Maison à vendre · 912, chemin de la Grande-Rivière, appartement 1206, secteur du Vieux-Port, Montréal'],
  ['en','House for sale · 15323 North Grandview Parkway, Upper Harbour Promenade, Suite 224, Montréal'],
  ['zh','独立屋出售 · 蒙特利尔旧港河畔住宅社区北区步行街内带有采光天井和双层露台的复式住宅，蒙特利尔市中心'],
] as const)('retains unusually long public title text in %s',async(lang,title)=>{
  const item={...base,title};
  await act(async()=>root.render(<PropertyCard item={item} lang={lang}/>));
  expect(host.querySelector('h3')?.textContent).toBe(listingCardContent(item,lang).title);
  expect(host.querySelector('h3')?.textContent).toContain(lang==='fr'?'Grande-Rivière':lang==='en'?'Upper Harbour Promenade':'双层露台');
});
