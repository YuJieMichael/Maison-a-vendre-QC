// @vitest-environment jsdom
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {beforeEach,afterEach,it,expect,vi} from 'vitest';
import {NewsletterBanner,type NewsletterSubscribe} from '../src/newsletter-banner';
import {newsletterCopy} from '../src/newsletter-copy';
import {newsletterSuppressed} from '../src/lib/newsletter-session';
const analytics=vi.hoisted(()=>({track:vi.fn()}));
vi.mock('../src/lib/google-ads-measurement.mjs',()=>({trackNewsletterEvent:analytics.track}));
let root:ReturnType<typeof createRoot>,host:HTMLDivElement;
const render=async(lang:'fr'|'en'|'zh'='fr',eligible=true,subscribe?:NewsletterSubscribe)=>act(async()=>root.render(<NewsletterBanner lang={lang} eligible={eligible} subscribe={subscribe}/>));
const advance=async()=>act(async()=>vi.advanceTimersByTime(500));
const showing=()=>host.querySelector('dialog[open]');
beforeEach(()=>{
 Object.defineProperty(HTMLDialogElement.prototype,'showModal',{configurable:true,value:function(){this.open=true;}});
 Object.defineProperty(HTMLDialogElement.prototype,'close',{configurable:true,value:function(){this.open=false;}});
 vi.useFakeTimers();Object.assign(globalThis,{IS_REACT_ACT_ENVIRONMENT:true});localStorage.clear();sessionStorage.clear();analytics.track.mockReset();
 vi.spyOn(document,'visibilityState','get').mockReturnValue('visible');vi.stubGlobal('innerWidth',1280);vi.stubGlobal('innerHeight',900);
 vi.stubGlobal('fetch',vi.fn());host=document.createElement('div');document.body.append(host);root=createRoot(host);
});
afterEach(async()=>{await act(async()=>root.unmount());document.body.innerHTML='';vi.restoreAllMocks();vi.unstubAllGlobals();vi.useRealTimers();});
for(const lang of ['fr','en','zh'] as const)it(`shows the polished signup in ${lang} without automatic network requests`,async()=>{
 await render(lang);expect(showing()).not.toBeNull();expect(host.querySelector('h2')?.textContent).toBe(newsletterCopy[lang].titleStart+' '+newsletterCopy[lang].titleAccent);expect(host.textContent).not.toContain(newsletterCopy[lang].unavailable);
 expect(host.querySelector<HTMLInputElement>('input[type=email]')!.disabled).toBe(false);expect(host.querySelector<HTMLButtonElement>('.newsletter-submit')!.disabled).toBe(false);
 expect(host.querySelector('dialog[open]')).not.toBeNull();expect(document.activeElement).toBe(host.querySelector('.newsletter-close'));
 expect(fetch).not.toHaveBeenCalled();expect(analytics.track.mock.calls).toEqual([['newsletter_banner_view',lang]]);
});
async function fill(){
 const input=host.querySelector<HTMLInputElement>('input[type=email]')!;
 await act(async()=>{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')!.set!.call(input,'  Buyer@Example.com  '.trim());input.dispatchEvent(new Event('input',{bubbles:true}));});
 await act(async()=>host.querySelector<HTMLInputElement>('input[type=checkbox]')!.click());
}
const submit=()=>act(async()=>host.querySelector('form')!.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})));
it('does not fabricate a subscription without a backend and retains the entered email',async()=>{
 await render('en');await fill();await submit();expect(host.querySelector('[role=status]')?.textContent).toBe(newsletterCopy.en.unavailable);
 expect(host.querySelector<HTMLInputElement>('input[type=email]')!.value).toBe('Buyer@Example.com');expect(newsletterSuppressed()).toBe(false);expect(fetch).not.toHaveBeenCalled();
 expect(analytics.track.mock.calls.map(c=>c[0])).toEqual(['newsletter_banner_view','newsletter_banner_submit','newsletter_banner_error']);
});
it('requires explicit consent and prevents duplicate in-flight submissions when an adapter is connected',async()=>{
 let resolve!:(value:{subscribed:true})=>void;const adapter=vi.fn(()=>new Promise<{subscribed:true}>(r=>{resolve=r;}));
 await render('en',true,adapter);await submit();expect(adapter).not.toHaveBeenCalled();await fill();await submit();await submit();expect(adapter).toHaveBeenCalledTimes(1);
 expect(adapter).toHaveBeenCalledWith({email:'buyer@example.com',language:'en',consent:true,sourceWebsite:location.origin,source:'buyer_banner',page:'/'});
 expect(host.querySelector('.newsletter-submit')?.textContent).toContain(newsletterCopy.en.cta);
 await act(async()=>resolve({subscribed:true}));expect(host.querySelector('[role=status]')?.textContent).toContain(newsletterCopy.en.success);expect(newsletterSuppressed(Date.now()+3650*86400000)).toBe(true);
 await act(async()=>host.querySelector<HTMLButtonElement>('.newsletter-close')!.click());expect(newsletterSuppressed(Date.now()+3650*86400000)).toBe(true);
});
it('never treats a missing confirmation or backend error as a successful subscription',async()=>{
 await render('en',true,async()=>{throw Error('offline');});await fill();await submit();expect(host.querySelector('[role=alert]')).not.toBeNull();expect(newsletterSuppressed()).toBe(false);
 expect(analytics.track.mock.calls.some(c=>c[0]==='newsletter_banner_success')).toBe(false);
});it('dismisses by keyboard, persists seven days and never repeats its view event on language changes',async()=>{
 await render();await render('en');expect(analytics.track).toHaveBeenCalledTimes(1);
 await act(async()=>host.querySelector('dialog')!.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})));
 await advance();expect(showing()).toBeNull();expect(newsletterSuppressed()).toBe(true);expect(analytics.track).toHaveBeenLastCalledWith('newsletter_banner_dismiss','en');
});
it('defers active forms and existing dialogs and yields to other promotional banners',async()=>{
 const input=document.createElement('input');document.body.append(input);input.focus();await render();expect(showing()).toBeNull();input.blur();await advance();expect(showing()).not.toBeNull();
 const dialog=document.createElement('dialog');dialog.open=true;document.body.append(dialog);vi.spyOn(dialog,'getBoundingClientRect').mockReturnValue({width:300,height:200} as DOMRect);await advance();expect(showing()).toBeNull();
 dialog.remove();await advance();expect(showing()).not.toBeNull();
 const other=document.createElement('aside');other.dataset.promotionalBanner='';document.body.append(other);vi.spyOn(other,'getBoundingClientRect').mockReturnValue({width:300,height:200} as DOMRect);await advance();expect(showing()).toBeNull();
});
it('hides on excluded routes',async()=>{
 await render();expect(showing()).not.toBeNull();
 await render('fr',false);expect(showing()).toBeNull();
});
it.each(['pending','already-subscribed'] as const)('shows the %s response without permanently suppressing the modal', async status=>{
 await render('en',true,async()=>({status}));
 await fill();await submit();
 expect(host.querySelector('[role=status] h2')?.textContent).toBe(status==='pending'?newsletterCopy.en.pending:newsletterCopy.en.already);
 expect(newsletterSuppressed()).toBe(false);
 expect(analytics.track.mock.calls.some(c=>c[0]==='newsletter_banner_success')).toBe(false);
});
it('associates localized invalid-email feedback with the input',async()=>{
 await render('fr');await submit();
 const email=host.querySelector('input[type=email]');
 expect(email?.getAttribute('aria-invalid')).toBe('true');
 expect(email?.getAttribute('aria-describedby')).toBe('newsletter-feedback');
 expect(host.querySelector('[role=alert]')?.textContent).toBe(newsletterCopy.fr.invalid);
});
it('honours dismissal in another tab',async()=>{
 await render();localStorage.setItem('buyer-newsletter-suppression:v1',JSON.stringify({until:Date.now()+86400000}));await act(async()=>window.dispatchEvent(new Event('storage')));expect(showing()).toBeNull();
});


it('restores focus and page scrolling after the animated dismissal',async()=>{
 const link=document.createElement('a');link.href='#';link.textContent='Previous focus';document.body.prepend(link);link.focus();
 document.documentElement.style.overflow='auto';document.documentElement.style.scrollbarGutter='';
 await render();expect(document.documentElement.style.overflow).toBe('hidden');expect(document.activeElement).toBe(host.querySelector('.newsletter-close'));
 await act(async()=>host.querySelector<HTMLButtonElement>('.newsletter-close')!.click());expect(showing()).not.toBeNull();
 await act(async()=>vi.advanceTimersByTime(220));expect(showing()).toBeNull();expect(document.documentElement.style.overflow).toBe('auto');expect(document.activeElement).toBe(link);
 document.documentElement.style.overflow='';
});
it('adapts to the visual viewport when a mobile keyboard opens',async()=>{
 const viewport=new EventTarget() as EventTarget&{height:number;offsetTop:number};viewport.height=800;viewport.offsetTop=0;vi.stubGlobal('visualViewport',viewport);
 await render();expect(host.querySelector('dialog')?.dataset.compact).toBe('false');
 viewport.height=380;viewport.offsetTop=30;await act(async()=>viewport.dispatchEvent(new Event('resize')));
 const dialog=host.querySelector('dialog')!;expect(dialog.dataset.compact).toBe('true');expect(dialog.style.getPropertyValue('--newsletter-viewport-height')).toBe('380px');expect(dialog.style.getPropertyValue('--newsletter-viewport-top')).toBe('30px');
});
it('uses immediate dismissal with reduced motion and counts repeated close actions only once',async()=>{
 vi.stubGlobal('matchMedia',()=>({matches:true}));await render();
 await act(async()=>{host.querySelector<HTMLButtonElement>('.newsletter-close')!.click();host.querySelector<HTMLButtonElement>('.newsletter-close')!.click();});
 await act(async()=>vi.advanceTimersByTime(0));expect(showing()).toBeNull();expect(analytics.track.mock.calls.filter(c=>c[0]==='newsletter_banner_dismiss')).toHaveLength(1);
});
