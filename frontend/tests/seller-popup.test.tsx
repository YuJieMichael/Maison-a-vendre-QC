// @vitest-environment jsdom
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {beforeEach,afterEach,it,expect,vi} from 'vitest';
import {SellerPopup,sellerPopupPlacement} from '../src/seller-popup';
import {sellerPopupKey} from '../src/lib/seller-popup-session';
const analytics=vi.hoisted(()=>({track:vi.fn()}));
vi.mock('../src/lib/google-ads-measurement.mjs',()=>({trackSellerPopupEvent:analytics.track}));
let root:ReturnType<typeof createRoot>,host:HTMLDivElement,focused=true,visibility='visible';
const render=async(eligible=true,lang:'fr'|'en'|'zh'='en')=>act(async()=>root.render(<React.StrictMode><SellerPopup lang={lang} eligible={eligible}/></React.StrictMode>));
const advance=async(ms:number)=>act(async()=>vi.advanceTimersByTime(ms));
beforeEach(()=>{
 const prototype=HTMLDialogElement.prototype;
 for(const [key,value] of Object.entries({
  showModal(this:HTMLDialogElement){this.open=true;this.querySelector('button')?.focus();},
  close(this:HTMLDialogElement){this.open=false;},
 })){
  if(!(key in prototype))Object.defineProperty(prototype,key,{configurable:true,value});
 }
 vi.useFakeTimers();Object.assign(globalThis,{IS_REACT_ACT_ENVIRONMENT:true});
 sessionStorage.clear();focused=true;visibility='visible';analytics.track.mockReset();
 vi.spyOn(document,'hasFocus').mockImplementation(()=>focused);
 vi.spyOn(document,'visibilityState','get').mockImplementation(()=>visibility as DocumentVisibilityState);
 vi.stubGlobal('innerWidth',1280);vi.stubGlobal('innerHeight',900);vi.stubGlobal('visualViewport',null);
 document.body.innerHTML='<a class="brand" href="/">Home</a><div id="host"></div>';host=document.getElementById('host')!;root=createRoot(host);
});
afterEach(async()=>{await act(async()=>root.unmount());vi.restoreAllMocks();vi.unstubAllGlobals();vi.useRealTimers();document.body.innerHTML='';});
it('appears after 10 active seconds, focuses the dismiss button, and appears only once across remounts',async()=>{
 await render();await advance(9750);expect(host.querySelector('dialog[open]')).toBeNull();
 await advance(250);expect(host.textContent).toContain('Selling on your own?');expect(document.activeElement).toBe(host.querySelector('button'));
 expect(host.querySelector('a')?.getAttribute('href')).toBe('#publier');expect(analytics.track).toHaveBeenCalledTimes(1);
 await act(async()=>host.querySelector<HTMLButtonElement>('button')!.click());expect(host.querySelector('dialog[open]')).toBeNull();
 await act(async()=>root.unmount());root=createRoot(host);await render();await advance(20000);expect(host.querySelector('dialog[open]')).toBeNull();
 expect(analytics.track.mock.calls.map(c=>c[0])).toEqual(['seller_popup_impression','seller_popup_dismissed']);
});
it('pauses while hidden or unfocused and preserves accumulated time across page remounts',async()=>{
 await render();await advance(4000);visibility='hidden';await act(async()=>document.dispatchEvent(new Event('visibilitychange')));await advance(20000);
 visibility='visible';focused=false;await act(async()=>document.dispatchEvent(new Event('visibilitychange')));await advance(5000);expect(host.querySelector('dialog[open]')).toBeNull();
 focused=true;await act(async()=>window.dispatchEvent(new Event('focus')));await advance(2000);
 await act(async()=>root.unmount());root=createRoot(host);await render();await advance(3750);expect(host.querySelector('dialog[open]')).toBeNull();await advance(250);expect(host.querySelector('dialog[open]')).not.toBeNull();
});
it('never appears on an excluded route; public navigation does not reset the clock',async()=>{
 await render(false);await advance(20000);expect(host.querySelector('dialog[open]')).toBeNull();
 await render(true);await advance(4250);await render(true,'fr');await advance(5750);expect(host.textContent).toContain('Vous vendez sans courtier?');
 await render(false);expect(host.querySelector('dialog[open]')).toBeNull();await advance(250);await render(true);await advance(20000);expect(host.querySelector('dialog[open]')).toBeNull();
});
it('defers during input and visible consent dialogs and hides for active conversion bars',async()=>{
 const input=document.createElement('input');document.body.append(input);input.focus();await render();await advance(15000);expect(host.querySelector('dialog[open]')).toBeNull();input.blur();await advance(250);
 const dialog=document.createElement('dialog');dialog.open=true;document.body.append(dialog);vi.spyOn(dialog,'getBoundingClientRect').mockReturnValue({width:300,height:200,top:10,bottom:210} as DOMRect);
 await advance(15000);expect(host.querySelector('dialog[open]')).toBeNull();dialog.remove();await advance(10250);expect(host.querySelector('dialog[open]')).not.toBeNull();
 const bar=document.createElement('div');bar.className='compare-bar';document.body.append(bar);vi.spyOn(bar,'getBoundingClientRect').mockReturnValue({width:300,height:80,top:700,bottom:780} as DOMRect);await advance(250);expect(host.querySelector('dialog[open]')).toBeNull();
});
it('CTA is tracked once and preserves the existing submission link',async()=>{
 await render();await advance(10000);const link=host.querySelector('a')!;expect(link.getAttribute('href')).toBe('#publier');await act(async()=>link.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true})));expect(host.querySelector('dialog[open]')).toBeNull();expect(analytics.track).toHaveBeenCalledWith('seller_popup_cta_clicked',{language:'en',placement:'desktop'});
});
it('fails closed with unavailable session storage and defers on small mobile viewports',async()=>{
 vi.spyOn(Storage.prototype,'getItem').mockImplementation(()=>{throw Error('blocked')});await render();await advance(15000);expect(host.querySelector('dialog[open]')).toBeNull();
 vi.stubGlobal('innerWidth',390);vi.stubGlobal('innerHeight',500);expect(sellerPopupPlacement()).toBeNull();
});
it('retains all requested localized content and a labelled keyboard dismissal control',async()=>{
 await render(true,'zh');await advance(10000);expect(host.textContent).toContain('首月免费');expect(host.textContent).toContain('无需信用卡。');const close=host.querySelector('button')!;expect(close.getAttribute('aria-label')).toBe('关闭房源发布优惠');
 await act(async()=>host.querySelector('dialog')!.dispatchEvent(new Event('cancel',{cancelable:true})));expect(host.querySelector('dialog[open]')).toBeNull();expect(JSON.parse(sessionStorage.getItem(sellerPopupKey)! ).shown).toBe(true);
});
