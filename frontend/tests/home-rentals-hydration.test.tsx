// @vitest-environment jsdom
import {act} from 'react';
import {renderToString} from 'react-dom/server';
import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {HomeRentals} from '../src/home-rentals';
import {attachHomeRentals} from '../src/home-rentals-client';
import type {Listing} from '../src/listings-data';

const live=vi.hoisted(()=>({items:[] as Listing[],loading:true,error:false,listeners:new Set<()=>void>()}));
vi.mock('../src/lib/public-listings',async()=>{
  const {useEffect,useState}=await import('react');
  return {usePublicListings:()=>{
    const [view,setView]=useState(()=>({...live}));
    useEffect(()=>{
      const listener=()=>setView({...live});
      live.listeners.add(listener);
      return ()=>{live.listeners.delete(listener);};
    },[]);
    return view;
  }};
});

const rental:Listing={
  id:'rental',reference:'100050',type:'condo',title:'Example rental',district:'Example rental',
  city:'Montréal',postal:'',aliases:'',price:1495,beds:1,baths:1,area:430,date:'2026-12-16',
  mode:'broker',parking:false,outdoor:false,transaction:'rent',image:'/centris/13008638/001.webp',real:true,
};

beforeEach(()=>{
  Object.assign(globalThis,{IS_REACT_ACT_ENVIRONMENT:true});
  live.items=[];live.loading=true;live.error=false;
});
afterEach(()=>{document.body.replaceChildren();});

it('keeps the first rental image node through hydration and a live price refresh',async()=>{
  const host=document.createElement('div');
  host.innerHTML=renderToString(<HomeRentals lang="en" items={[rental]} interactive={false}/>);
  document.body.append(host);
  const cover=host.querySelector('.listing-tile-media img');
  const sourceSet=cover?.getAttribute('srcset');
  expect(sourceSet).toContain('13008638-001-768w');
  expect(cover?.getAttribute('fetchpriority')).toBe('high');
  let detach:(()=>void)|undefined;
  await act(async()=>{detach=attachHomeRentals(host,'en',[rental]);});
  expect(host.querySelector('.listing-tile-media img')).toBe(cover);
  await act(async()=>{
    live.items=[{...rental,price:1595,photos:[rental.image,'/centris/13008638/003.webp']}];
    live.loading=false;
    live.listeners.forEach(listener=>listener());
  });
  expect(host.querySelector('.listing-tile-media img')).toBe(cover);
  expect(cover?.getAttribute('srcset')).toBe(sourceSet);
  expect(host.textContent).toContain('1,595');
  expect(host.querySelector('.save-property')).not.toBeNull();
  expect(host.querySelector('.show-extra')).toBeNull();
  await act(async()=>host.querySelector<HTMLButtonElement>('.phone-show-controls button[aria-label="Show photo 2 / 2"]')?.click());
  expect(host.querySelector('.show-extra[data-current]')?.previousElementSibling?.getAttribute('srcset')).toContain('13008638-003-768w');
  expect(host.querySelector('.listing-tile-media > img')).toBe(cover);
  await act(async()=>detach?.());
});
