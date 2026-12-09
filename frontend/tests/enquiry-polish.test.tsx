// @vitest-environment jsdom
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {afterEach,expect,it,vi} from 'vitest';
import type {Listing} from '../src/listings-data';
const catalogue=vi.hoisted(()=>({items:[] as Listing[],loading:false,error:false}));
vi.mock('../src/auth',()=>({useAuth:()=>({user:null})}));
vi.mock('../src/lib/supabase',()=>({backendConfigured:true}));
vi.mock('../src/lib/public-listings',()=>({publicListingsEnabled:true,usePublicListings:()=>catalogue}));
import {EnquiryForm} from '../src/enquiry';
import {parseEnquiry} from '../../supabase/functions/_shared/enquiry';

let root:ReturnType<typeof createRoot>;
afterEach(async()=>{if(root)await act(async()=>root.unmount());document.body.innerHTML='';catalogue.items=[];catalogue.loading=false;catalogue.error=false;vi.unstubAllGlobals();vi.unstubAllEnvs();});
async function setup(lang:'en'|'fr'|'zh'='en'){
  Object.assign(globalThis,{IS_REACT_ACT_ENVIRONMENT:true});
  vi.stubEnv('VITE_ENQUIRY_ENABLED','true');
  document.body.innerHTML='<div id="app"></div>';
  root=createRoot(document.getElementById('app')!);
  await act(async()=>root.render(<EnquiryForm kind="buyer" lang={lang} listingReference="100053"/>));
  return document.querySelector('form')!;
}
async function fill(form:HTMLFormElement,name:string,value:string){
  const field=form.elements.namedItem(name) as HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement;
  const proto=field instanceof HTMLSelectElement?HTMLSelectElement.prototype:field instanceof HTMLTextAreaElement?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;
  await act(async()=>{Object.getOwnPropertyDescriptor(proto,'value')!.set!.call(field,value);field.dispatchEvent(new Event('input',{bubbles:true}));field.dispatchEvent(new Event('change',{bubbles:true}));});
}
it.each(['en','fr','zh'] as const)('keeps the short %s enquiry fully compatible with optional fields and a closed fold',async lang=>{
  const send=vi.fn().mockResolvedValue({ok:true,status:200,json:async()=>({ok:true})});vi.stubGlobal('fetch',send);
  const form=await setup(lang);
  expect([...form.querySelectorAll('[required]')].map(e=>e.getAttribute('name'))).toEqual(['name','email']);
  expect([...form.querySelectorAll('details')].every(e=>!e.open)).toBe(true);
  const message=form.elements.namedItem('requirements') as HTMLTextAreaElement;
  expect(message.closest('details')).toBeNull();
  expect(form.elements.namedItem('listingReference')).toHaveProperty('type','hidden');
  await fill(form,'name','Preview Buyer');await fill(form,'email','preview@example.test');
  await fill(form,'requirements','Please confirm viewing availability.');
  await fill(form,'budgetMax','900000');await fill(form,'city','Brossard');
  await fill(form,'contactLanguage','fr');await fill(form,'phone','5145550100');
  await act(async()=>form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})));
  expect(parseEnquiry(JSON.parse(send.mock.calls[0][1].body))).toMatchObject({kind:'buyer',language:lang,listingReference:'100053',city:'Brossard',budgetMax:'900000',phone:'5145550100',contactLanguage:'fr',requirements:'Please confirm viewing availability.'});
  const receipt=document.querySelector<HTMLElement>('.enquiry-card[role=status]')!;
  expect(document.activeElement).toBe(receipt.querySelector('h2'));
  expect(receipt.querySelector('a')?.getAttribute('href')).toBe(`/${lang}/proprietes/100053/`);
});
it('opens hidden budget criteria and keeps all inputs on range error',async()=>{
  const send=vi.fn();vi.stubGlobal('fetch',send);const form=await setup();
  await fill(form,'name','Preview Buyer');await fill(form,'email','preview@example.test');
  await fill(form,'budgetMin','900000');await fill(form,'budgetMax','800000');
  await fill(form,'requirements','Keep my message');
  await act(async()=>form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})));
  expect(send).not.toHaveBeenCalled();
  expect(form.querySelector<HTMLDetailsElement>('.enquiry-project-options')?.open).toBe(true);
  expect(document.activeElement).toBe(form.elements.namedItem('budgetMax'));
  expect((form.elements.namedItem('requirements') as HTMLTextAreaElement).value).toBe('Keep my message');
});
it('exposes a folded required daycare choice when native validation fails',async()=>{
  const form=await setup();await fill(form,'propertyType','daycare');
  const fold=form.querySelector<HTMLDetailsElement>('.enquiry-project-options')!;
  fold.open=false;
  await act(async()=>form.querySelector<HTMLInputElement>('[name=daycareSubsidy]')!.dispatchEvent(new Event('invalid',{bubbles:false,cancelable:true})));
  expect(fold.open).toBe(true);
});
it('keeps the selected reference usable during catalogue loading and failure',async()=>{
  catalogue.loading=true;const form=await setup();
  expect(document.querySelector('.enquiry-property-summary')?.getAttribute('aria-busy')).toBe('true');
  expect(form.elements.namedItem('listingReference')).toHaveProperty('value','100053');
  catalogue.loading=false;catalogue.error=true;
  await act(async()=>root.render(<EnquiryForm kind="buyer" lang="en" listingReference="100053"/>));
  expect(document.querySelector('.enquiry-property-summary')?.textContent).toContain('will still include this reference');
  expect(form.querySelector('button[type=submit]')).toHaveProperty('disabled',false);
});
it('uses only public property context and hides a failed photo without blocking the form',async()=>{
  catalogue.items=[{id:'uuid',reference:'100053',title:'7180, Rue Liege',district:'7180, Rue Liege',city:'Brossard',type:'house',image:'/test-photo.webp'} as Listing];
  await setup('zh');
  const context=document.querySelector('.enquiry-property-summary')!;
  expect(context.textContent).toContain('7180, Rue Liege');
  const image=context.querySelector('img')!;
  await act(async()=>image.dispatchEvent(new Event('error')));
  expect(image.hidden).toBe(true);
  expect(document.querySelector('form button[type=submit]')).toHaveProperty('disabled',false);
});
