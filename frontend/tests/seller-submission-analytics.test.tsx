// @vitest-environment jsdom
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {afterEach,expect,it,vi} from 'vitest';
vi.hoisted(()=>vi.stubEnv('VITE_LISTING_PUBLICATION_ENABLED','true'));
const auth=vi.hoisted(()=>({
 getSession:vi.fn(async()=>({data:{session:null as null|{user:{id:string};access_token:string}},error:null})),
 rpc:vi.fn(async()=>({data:false,error:null})),
}));
vi.mock('../src/lib/supabase',()=>({backendConfigured:true,supabase:{auth:{getSession:auth.getSession},rpc:auth.rpc}}));
vi.mock('../src/lib/listing-photo',()=>({prepareListingPhoto:vi.fn(async()=> 'data:image/png;base64,test')}));
vi.mock('../src/lib/google-ads-measurement.mjs',()=>({trackGoogleAdsLead:vi.fn(),trackSellerListingSubmitted:vi.fn(),trackSellerFunnelEvent:vi.fn()}));
import {trackSellerListingSubmitted} from '../src/lib/google-ads-measurement.mjs';
import {PublishProperty} from '../src/publish-property';
let root:ReturnType<typeof createRoot>;
afterEach(async()=>{await act(async()=>root?.unmount());document.body.innerHTML='';vi.clearAllMocks();vi.unstubAllGlobals();auth.getSession.mockResolvedValue({data:{session:null},error:null});auth.rpc.mockResolvedValue({data:false,error:null});});
it.each([{ok:true,reference:'100123',expected:1,permanent:false},{ok:false,reference:'100123',expected:0,permanent:false},{ok:true,reference:null,expected:0,permanent:false},{ok:true,reference:'100124',expected:1,permanent:true}])('tracks only confirmed server receipts: %j',async({ok,reference,expected,permanent})=>{
 document.body.innerHTML='<div id="test"></div>';root=createRoot(document.getElementById('test')!);
 vi.stubGlobal('scrollTo',vi.fn());
 if(permanent){
  auth.getSession.mockResolvedValue({data:{session:{user:{id:'verified-account'},access_token:'mock-token'}},error:null});
  auth.rpc.mockResolvedValue({data:true,error:null});
 }
 const fetch=vi.fn(async()=>({ok:true,json:async()=>({ok,reference,permanentPublication:permanent})}));vi.stubGlobal('fetch',fetch);
 await act(async()=>root.render(<PublishProperty lang="en"/>));
 if(permanent)expect(document.querySelector('aside')?.textContent).toContain('Permanent publication');
 const form=document.querySelector('form')!;
 for(const [name,value] of Object.entries({title:'Test property',city:'Québec',district:'Saint-Roch',postal:'G1K 3A1',price:500000,type:'house',beds:3,baths:2,area:1400,description:'Description',mode:'owner',name:'Test seller',email:'test@example.test'})){
 const input=form.elements.namedItem(name) as HTMLInputElement|null;if(input)input.value=String(value);
 }
 (form.elements.namedItem('consent') as HTMLInputElement).checked=true;
 const file=document.querySelector<HTMLInputElement>('input[type=file]')!;Object.defineProperty(file,'files',{value:[new File(['test'],'house.png',{type:'image/png'})]});
 await act(async()=>file.dispatchEvent(new Event('change',{bubbles:true})));
 await act(async()=>form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})));
 expect(form.hidden).toBe(true);expect(trackSellerListingSubmitted).not.toHaveBeenCalled();
 await act(async()=>document.querySelector('.enquiry-card:not(form)')!.querySelectorAll('button')[1].click());
 expect(fetch).toHaveBeenCalledTimes(1);expect(trackSellerListingSubmitted).toHaveBeenCalledTimes(expected);
 if(permanent){
  expect(fetch.mock.calls[0][1].headers.Authorization).toBe('Bearer mock-token');
  expect(document.body.textContent).toContain('remains published until authorized removal');
 } else expect(fetch.mock.calls[0][1].headers.Authorization).toBeUndefined();
 if(expected)expect(trackSellerListingSubmitted).toHaveBeenCalledWith(JSON.parse(fetch.mock.calls[0][1].body).requestId);
});
