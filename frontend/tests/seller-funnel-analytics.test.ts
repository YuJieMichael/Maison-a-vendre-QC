// @vitest-environment jsdom
import {beforeEach,afterEach,it,expect,vi} from 'vitest';
let measurement:typeof import('../src/lib/google-ads-measurement.mjs');
const gtag=vi.fn();
const setup=()=>measurement.installGoogleAdsMeasurement({origin:location.origin,tagId:'AW-123456',analyticsId:'G-TEST123456',buyer:'BUY',seller:'SELL',mount:'#mount'});
const accept=()=>[...document.querySelectorAll('dialog button')].find(b=>b.textContent==='Allow')?.dispatchEvent(new MouseEvent('click'));
beforeEach(async()=>{
 vi.resetModules();localStorage.clear();sessionStorage.clear();document.body.innerHTML='<span id="mount"></span>';document.documentElement.lang='en';
 vi.stubGlobal('gtag',gtag);gtag.mockReset();Object.defineProperty(HTMLDialogElement.prototype,'close',{value:vi.fn(),configurable:true});
 Object.defineProperty(navigator,'globalPrivacyControl',{value:false,configurable:true});Object.defineProperty(navigator,'doNotTrack',{value:'0',configurable:true});
 measurement=await import('../src/lib/google-ads-measurement.mjs');
});
afterEach(()=>{vi.restoreAllMocks();vi.unstubAllGlobals();document.body.innerHTML='';document.head.querySelectorAll('script').forEach(s=>s.remove());});
it('does not track before explicit consent, including prior Ads-only consent',()=>{
 localStorage.setItem('google-ads-measurement:v1','granted');setup();
 expect(measurement.trackSellerFunnelEvent('seller_listing_started','fr')).toBe(false);
 expect(gtag.mock.calls.filter(c=>c[0]==='event')).toHaveLength(0);
});
it('records the embedded offer funnel after consent and deduplicates request IDs',()=>{
 setup();accept();const id='12345678-1234-1234-1234-123456789abc';
 measurement.trackSellerFunnelEvent('seller_offer_cta_clicked','fr');measurement.trackSellerFunnelEvent('seller_listing_started','fr');
 measurement.trackSellerListingSubmitted(id);measurement.trackSellerListingSubmitted(id);
 const events=gtag.mock.calls.filter(c=>c[0]==='event');expect(events.map(c=>c[1])).toEqual(['seller_offer_cta_clicked','seller_listing_started','seller_listing_submitted']);
 expect(events[2][2]).toMatchObject({submission_source:'other',transaction_id:id,send_to:'G-TEST123456'});expect(JSON.stringify(events)).not.toMatch(/email|phone|address|property_title|popup_id/);
});
it('suppresses events after privacy signals and after consent withdrawal',()=>{
 setup();accept();Object.defineProperty(navigator,'globalPrivacyControl',{value:true,configurable:true});expect(measurement.trackSellerFunnelEvent('seller_offer_cta_clicked','fr')).toBe(false);
 Object.defineProperty(navigator,'globalPrivacyControl',{value:false,configurable:true});[...document.querySelectorAll('dialog button')].find(b=>b.textContent==='Decline')!.dispatchEvent(new MouseEvent('click'));expect(measurement.trackSellerFunnelEvent('seller_listing_started','fr')).toBe(false);
});
it('does not invent a reporting destination when GA4 is unconfigured',()=>{
 measurement.installGoogleAdsMeasurement({origin:location.origin,tagId:'AW-123456',buyer:'BUY',seller:'SELL',mount:'#mount'});accept();expect(measurement.trackSellerFunnelEvent('seller_listing_started','fr')).toBe(false);
});
it('reports only recognized acquisition channels and removes raw referrer and search terms from consented events',()=>{
 const pathname='/fr/proprietes/?q=private%20address';
 history.replaceState(null,'',pathname);
 const referrer=vi.spyOn(document,'referrer','get').mockReturnValue('https://www.perplexity.ai/search?q=private-name');
 setup();
 expect(measurement.trackSellerFunnelEvent('seller_listing_started','fr')).toBe(false);
 expect(sessionStorage.getItem('seller-search-referral:v1')).toBeNull();
 accept();
 expect(measurement.trackSellerFunnelEvent('seller_listing_started','fr')).toBe(true);
 const last=gtag.mock.calls.find(call=>call[1]==='seller_listing_started');
 expect(last?.[2]).toMatchObject({acquisition_channel:'perplexity_referral',page_location:location.origin+'/fr/',page_referrer:''});
 expect(JSON.stringify(last)).not.toMatch(/private-name|private%20address/);
 referrer.mockRestore();
 history.replaceState(null,'','/');
});
it('newsletter analytics require consent and include only fixed non-personal fields',()=>{
 setup();expect(measurement.trackNewsletterEvent('newsletter_banner_view','fr')).toBe(false);accept();
 measurement.trackNewsletterEvent('newsletter_banner_view','zh');measurement.trackNewsletterEvent('newsletter_banner_dismiss','zh');
 const events=gtag.mock.calls.filter(c=>c[0]==='event');expect(events.map(c=>c[1])).toEqual(['newsletter_banner_view','newsletter_banner_dismiss']);
 expect(events[0][2]).toEqual({send_to:'G-TEST123456',language:'zh',banner_id:'buyer_newsletter_v1',page_location:location.origin+'/',page_referrer:''});
});
it('records only recognized viewing events and placement after consent',()=>{
 setup();
 expect(measurement.trackPropertyEnquiryEvent('property_viewing_cta_click','en','mobile')).toBe(false);
 accept();
 history.replaceState(null,'','/fr/#acheter?listing=100050&intent=viewing&placement=sidebar');
 measurement.trackPropertyEnquiryEvent('property_viewing_form_submit','fr','sidebar');
 const last=gtag.mock.calls.find(call=> call[1]==='property_viewing_form_submit');
 expect(last?.[2]).toEqual({send_to:'G-TEST123456',language:'fr',placement:'sidebar',page_location:location.origin+'/',page_referrer:''});
 history.replaceState(null,'','/');
});
