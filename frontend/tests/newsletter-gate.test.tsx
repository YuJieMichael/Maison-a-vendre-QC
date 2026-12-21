// @vitest-environment jsdom
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {beforeEach,afterEach,it,expect,vi} from 'vitest';
import {NewsletterGate} from '../src/newsletter-gate';
import {suppressNewsletter} from '../src/lib/newsletter-session';
const senderStub=vi.hoisted(()=>vi.fn());
vi.mock('../src/lib/newsletter-api',()=>({newsletterSender:senderStub,subscribeNewsletter:vi.fn()}));
vi.mock('../src/newsletter-banner',()=>({NewsletterBanner:({eligible,lang}:{eligible:boolean;lang:string})=>eligible?<aside>{lang}</aside>:null}));
let root:ReturnType<typeof createRoot>,host:HTMLDivElement,visibility='visible';
const render=async(eligible=true,lang:'fr'|'en'|'zh'='fr')=>act(async()=>root.render(<NewsletterGate lang={lang} eligible={eligible}/>));
const advance=async(ms:number)=>act(async()=>vi.advanceTimersByTime(ms));
beforeEach(()=>{
 senderStub.mockResolvedValue({name:'Example sender',mailingAddress:'Example address',email:'mail@example.test'});vi.useFakeTimers();Object.assign(globalThis,{IS_REACT_ACT_ENVIRONMENT:true});
 vi.stubGlobal('matchMedia',()=>({matches:false}));
 localStorage.clear();sessionStorage.clear();visibility='visible';
 vi.spyOn(document,'visibilityState','get').mockImplementation(()=>visibility as DocumentVisibilityState);
 host=document.createElement('div');document.body.append(host);root=createRoot(host);
});
afterEach(async()=>{await act(async()=>root.unmount());host.remove();document.getElementById('newsletter-photo-preload')?.remove();vi.restoreAllMocks();vi.unstubAllGlobals();vi.useRealTimers();});
it('waits sixty visible seconds across navigation and pauses in a hidden tab',async()=>{
 await render();await advance(25000);visibility='hidden';await act(async()=>document.dispatchEvent(new Event('visibilitychange')));
 await advance(120000);expect(host.querySelector('aside')).toBeNull();
 visibility='visible';await act(async()=>document.dispatchEvent(new Event('visibilitychange')));await advance(15000);
 await act(async()=>root.unmount());root=createRoot(host);await render(true,'en');
 await advance(19000);expect(host.querySelector('aside')).toBeNull();await advance(1000);expect(host.textContent).toBe('en');
});
it('defers excluded pages and follows the current language without resetting time',async()=>{
 await render(false);await advance(60000);expect(host.querySelector('aside')).toBeNull();
 await render(true,'zh');expect(host.textContent).toBe('zh');await render(false);expect(host.querySelector('aside')).toBeNull();
});
it('does not load for a previously dismissed visitor',async()=>{
 suppressNewsletter();await render();await advance(120000);expect(host.querySelector('aside')).toBeNull();
});
it('preloads the photo shortly before eligibility, without opening the modal early',async()=>{
 await render();await advance(54000);
 expect(document.getElementById('newsletter-photo-preload')).toBeNull();
 await advance(1000);await act(async()=>vi.dynamicImportSettled());
 expect(document.querySelector('link#newsletter-photo-preload')?.getAttribute('type')).toBe('image/avif');
 expect(host.querySelector('aside')).toBeNull();
 await advance(5000);expect(host.textContent).toBe('fr');
});
it('does not offer an unavailable production subscription or preload its visual',async()=>{
 senderStub.mockResolvedValue(null);
 await render();await advance(60000);await act(async()=>vi.dynamicImportSettled());
 expect(host.querySelector('aside')).toBeNull();
 expect(document.getElementById('newsletter-photo-preload')).toBeNull();
});
