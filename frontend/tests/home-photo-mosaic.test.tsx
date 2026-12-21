// @vitest-environment jsdom
import {act,useState} from 'react';
import {createRoot,type Root} from 'react-dom/client';
import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {listingFallback,type Listing} from '../src/listings-data';
const live=vi.hoisted(()=>({items:[] as Listing[],loading:false}));
vi.mock('../src/lib/public-listings',()=>({publicListingsEnabled:true,usePublicListings:()=>({items:live.items,loading:live.loading,error:false})}));
import {FeaturedProperties,HomeListingBackdrop} from '../src/listings';
import {HomeSearchHero} from '../src/home-search-hero';
import type {HomeTransaction} from '../src/home-lifestyle';
const listing=(n:number,extra:Partial<Listing>={}):Listing=>({id:`id-${n}`,reference:String(100000+n),type:'condo',district:'',city:'Montréal (Ville-Marie)',postal:'',aliases:'',price:400000+n,beds:2,baths:1,area:800,date:'2026-10-28',mode:'broker',parking:null,outdoor:null,image:`/centris/${n}/001.webp`,real:true,transaction:'sale',...extra});
let root:Root,host:HTMLDivElement;
beforeEach(()=>{
 Object.assign(globalThis,{IS_REACT_ACT_ENVIRONMENT:true});
 vi.stubGlobal('matchMedia',()=>({matches:false}));
 vi.useFakeTimers();
 live.loading=false;host=document.createElement('div');document.body.append(host);root=createRoot(host);
});
afterEach(async()=>{await act(async()=>root.unmount());host.remove();vi.useRealTimers();vi.unstubAllGlobals();});
const show = () => act(async () => root.render(<HomeListingBackdrop lang="fr" loadingPreview={<span data-preview/>}/>));
const href = () => host.querySelector('.home-listing-photo')?.getAttribute('href');
const click = (label: string) => act(async () => host.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!.click());

it('shows one published photo and skips fallback, illustrative and confidential listings', async () => {
  live.items = [listing(1,{image:listingFallback}), listing(2,{source:{id:'x',url:'',placeholder:true}}),
    listing(3,{confidential:true}), listing(4), listing(5)];
  await show();
  expect(href()).toBe('/fr/proprietes/100004/');
  expect(host.querySelectorAll('.home-listing-image')).toHaveLength(1);
  expect(host.querySelectorAll('.show-window picture')).toHaveLength(1);
  expect(host.querySelectorAll('.home-listing-indicators button')).toHaveLength(2);
  await click('Afficher la photo 2 sur 2');
  expect(href()).toBe('/fr/proprietes/100005/');
  expect(host.querySelector('.home-listing-indicator[aria-pressed=true]')?.getAttribute('aria-label')).toBe('Afficher la photo 2 sur 2');
});

it('retains the static preview while loading and shows a single listing without controls', async () => {
  live.loading = true;
  live.items = [];
  await show();
  expect(host.querySelector('[data-preview]')).not.toBeNull();
  live.loading = false;
  live.items = [listing(1)];
  await show();
  expect(href()).toBe('/fr/proprietes/100001/');
  expect(host.querySelectorAll('.home-listing-indicator')).toHaveLength(1);
  expect(host.querySelector('.home-listing-indicators button')).toBeNull();
});

it('leads with the selected published photo and offers eight distinct slides without a pause button', async () => {
  const chosen='/centris/14236984/003.webp';
  live.items = [
    listing(50,{transaction:'rent'}),
    listing(36,{photos:[chosen]}),
    listing(201,{image:'/centris/50/001.webp'}),
    ...[51,52,53,54,55,56,57,58].map(n=>listing(n)),
  ];
  await show();
  expect(href()).toBe('/fr/proprietes/100036/');
  const lead=host.querySelector('.home-listing-image');
  expect(lead?.previousElementSibling?.getAttribute('srcset')).toContain(`${chosen} 1260w`);
  expect(lead?.previousElementSibling?.getAttribute('media')).toBe('(width > 600px)');
  expect(lead?.hasAttribute('src')).toBe(false);
  expect(host.querySelectorAll('.home-listing-indicators button')).toHaveLength(8);
  expect(host.querySelector('.show-play')).toBeNull();
  await click('Afficher la photo 8 sur 8');
  expect(href()).toBe('/fr/proprietes/100056/');
});

it('keeps the photo still until a visitor selects another one', async () => {
  live.items = [1,2,3,4].map(n=>listing(n));
  await show();
  await act(async () => vi.advanceTimersByTime(16000));
  expect(href()).toBe('/fr/proprietes/100001/');
  await click('Afficher la photo 2 sur 4');
  await act(async () => vi.advanceTimersByTime(16000));
  expect(href()).toBe('/fr/proprietes/100002/');
});

it('filters the homepage photos and listing cards together, including dual-purpose listings in either tab',async()=>{
  live.items=[
    listing(50,{transaction:'rent',price:1400}),
    listing(36),
    listing(81,{transaction:'sale-rent',rentPrice:2100}),
  ];
  function Homepage(){
    const [transaction,setTransaction]=useState<HomeTransaction>('');
    return <><HomeSearchHero lang="en" transaction={transaction} setTransaction={setTransaction}/>
      <FeaturedProperties lang="en" transaction={transaction}/></>;
  }
  await act(async()=>root.render(<Homepage/>));
  const modes=host.querySelectorAll<HTMLButtonElement>('.home-search-modes button');
  const cards=(id:string)=>[...host.querySelectorAll<HTMLAnchorElement>(`#${id} .property-card-link`)].map(link=>link.getAttribute('href'));
  expect(modes[0].getAttribute('aria-pressed')).toBe('true');
  expect(cards('locations')).toHaveLength(2);
  expect(cards('proprietes')).toHaveLength(2);
  await act(async()=>modes[1].click());
  expect(href()).toBe('/en/proprietes/100050/?transaction=rent');
  expect(cards('locations')).toEqual(['/en/proprietes/100050/?transaction=rent','/en/proprietes/100081/?transaction=rent']);
  expect(cards('proprietes')).toHaveLength(0);
  await click('Show photo 2 of 2');
  expect(href()).toBe('/en/proprietes/100081/?transaction=rent');
  expect(host.querySelector('.home-listing-caption strong')?.textContent).toContain('/month');
  await act(async()=>modes[2].click());
  expect(href()).toBe('/en/proprietes/100036/');
  expect(cards('locations')).toHaveLength(0);
  expect(cards('proprietes')).toEqual(['/en/proprietes/100036/','/en/proprietes/100081/']);
  await click('Show photo 2 of 2');
  expect(href()).toBe('/en/proprietes/100081/');
  expect(host.querySelector('.home-listing-caption strong')?.textContent).not.toContain('/month');
  await act(async()=>modes[0].click());
  expect(cards('locations')).toHaveLength(2);
  expect(cards('proprietes')).toHaveLength(2);
});
