import {searchReferral} from './search-referral.mjs';

const preferenceKey = 'google-ads-measurement:v1';
const sellerPreferenceKey = 'seller-offer-measurement:v1';
let sellerPreference;
let analyticsLoaded = false;
const denied = {
  ad_storage: 'denied', ad_user_data: 'denied',
  ad_personalization: 'denied', analytics_storage: 'denied',
};
const copy = {
  en: ['Ad measurement', 'Allow Google Ads to measure whether ads lead to an enquiry? This uses advertising cookies. Your form answers are kept separate.', 'Allow', 'Decline', 'Close'],
  fr: ['Mesure publicitaire', 'Autoriser Google Ads à mesurer si une annonce mène à une demande? Cette mesure utilise des témoins publicitaires. Les réponses au formulaire restent séparées.', 'Autoriser', 'Refuser', 'Fermer'],
  zh: ['广告衡量', '是否允许 Google Ads 使用广告 Cookie 来衡量广告是否带来询盘？表单填写内容会单独处理。', '允许', '拒绝', '关闭'],
};
let config;
let preference;
let loaded = false;
let settingsButton;
const reported = new Set();

function privacySignal() {
  return navigator.globalPrivacyControl === true || ['1', 'yes'].includes(navigator.doNotTrack);
}

const referralKey='seller-search-referral:v1';
const sourceValues=new Set(['google_organic','bing_organic','chatgpt_referral','perplexity_referral','copilot_referral',
  'paid_search','direct_or_unavailable','other_referral']);
function sellerEventContext() {
  const current=new URL(location.href);
  let previous;
  try {
    const stored=JSON.parse(sessionStorage.getItem(referralKey)||'null');
    if(stored&&sourceValues.has(stored.source)&&stored.until>Date.now()&&stored.until<=Date.now()+1800000)previous=stored;
  } catch {}
  const acquisition=searchReferral(document.referrer,current,previous?.source);
  if(acquisition!==previous?.source)try{
    sessionStorage.setItem(referralKey,JSON.stringify({source:acquisition,until:Date.now()+1800000}));
  }catch{}
  const localized=/^\/(en|fr|zh)\//.exec(current.pathname)?.[1]||'fr';
  return {acquisition_channel:acquisition,page_location:current.origin+'/'+localized+'/',page_referrer:''};
}

function readPreference() {
  try {
    const value = localStorage.getItem(preferenceKey);
    return ['granted', 'denied'].includes(value) ? value : undefined;
  } catch {
    return undefined;
  }
}

function readSellerPreference(){try{return localStorage.getItem(sellerPreferenceKey)==='granted'?'granted':'denied';}catch{return 'denied';}}
function hasAnalytics(){return /^G-[A-Z0-9]+$/.test(config?.analyticsId||'');}
function consentState(){return {...granted,analytics_storage:hasAnalytics()&&sellerPreference==='granted'?'granted':'denied'};}
function loadAnalytics(){if(!loaded||!hasAnalytics()||sellerPreference!=='granted'||preference!=='granted'||privacySignal()||analyticsLoaded)return;window.gtag('config',config.analyticsId,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false});analyticsLoaded=true;}
function command() {
  (window.dataLayer ??= []).push(arguments);
}

const granted = { ...denied, ad_storage: 'granted', ad_user_data: 'granted' };

function loadTag() {
  if (loaded || preference !== 'granted' || privacySignal()) return;
  window.gtag ??= command;
  window.gtag('consent', 'default', denied);
  window.gtag('consent', 'update', consentState());
  window.gtag('js', new Date());
  window.gtag('config', config.tagId, { allow_ad_personalization_signals: false, send_page_view: false });
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + config.tagId;
  document.head.append(script);
  loaded = true;
  loadAnalytics();
}

function button(text, action) {
  const el = document.createElement('button');
  el.type = 'button';
  el.textContent = text;
  el.addEventListener('click', action);
  return el;
}

export function installGoogleAdsMeasurement(options) {
  if (location.origin !== options.origin || privacySignal()) return;
  if (config) {
    document.querySelector(options.mount)?.append(settingsButton);
    return;
  }
  const query = new URLSearchParams(location.search);
  if (query.get('qa') === '1' || !/^AW-\d+$/.test(options.tagId) ||
      ![options.buyer, options.seller].every(label => /^[A-Za-z0-9_-]+$/.test(label || ''))) return;
  const mount = document.querySelector(options.mount);
  if (!mount) return;
  config = options;
  preference = readPreference();
  sellerPreference = readSellerPreference();

  const dialog = document.createElement('dialog');
  dialog.className = 'ads-measurement-dialog';
  const heading = document.createElement('h2');
  heading.id = 'ads-measurement-heading';
  dialog.setAttribute('aria-labelledby', heading.id);
  const description = document.createElement('p');
  const choose = value => {
    preference = value;
    sellerPreference = hasAnalytics()?value:'denied';
    try { localStorage.setItem(sellerPreferenceKey,sellerPreference); } catch {}
    try { localStorage.setItem(preferenceKey, value); } catch { /* Session choice still applies. */ }
    if (loaded) window.gtag('consent', 'update', value === 'granted' ? consentState() : denied);
    else if (value === 'granted') loadTag();
    loadAnalytics();
    if(value!=='granted'){try{sessionStorage.removeItem('seller-popup-attribution:v1');}catch{}}
    dialog.close();
  };
  const accept = button('', () => choose('granted'));
  const decline = button('', () => choose('denied'));
  const close = button('', () => dialog.close());
  const opener = button('', () => dialog.showModal());
  opener.className = 'ads-measurement-settings';
  const renderCopy = () => {
    const lang = document.documentElement.lang.split('-')[0];
    const [title, detail, yes, no, dismiss] = copy[lang] || copy.fr;
    heading.textContent = opener.textContent = title;
    description.textContent = hasAnalytics()?({
      en:'Allow Google to measure ad enquiries, seller-offer interactions and completed listing submissions? This uses advertising and analytics cookies. Your form answers are never included.',
      fr:'Autoriser Google à mesurer les demandes issues des annonces, les interactions avec l’offre aux vendeurs et les annonces soumises? Cette mesure utilise des témoins publicitaires et analytiques. Les réponses aux formulaires ne sont jamais transmises.',
      zh:'是否允许 Google 使用广告及分析 Cookie，衡量广告询盘、卖家优惠互动及已完成的房源提交？不会发送表单填写内容。'
    }[lang]||detail):detail;
    accept.textContent = yes;
    decline.textContent = no;
    close.textContent = dismiss;
  };
  const choices = document.createElement('div');
  choices.append(decline, accept, close);
  dialog.append(heading, description, choices);
  settingsButton = opener;
  mount.append(opener);
  document.body.append(dialog);
  renderCopy();
  new MutationObserver(renderCopy).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  window.addEventListener('storage', event => {
    if (event.key !== preferenceKey && event.key !== sellerPreferenceKey && event.key !== null) return;
    preference = readPreference();
  sellerPreference = readSellerPreference();
    if (loaded) window.gtag('consent', 'update', preference === 'granted' ? consentState() : denied);
    else loadTag();
    loadAnalytics();
  });
  if (preference === 'granted') loadTag();
  else if (!preference && (['gclid', 'gbraid', 'wbraid'].some(key => query.has(key)) ||
    (query.get('utm_source') === 'google' && query.get('utm_medium') === 'cpc'))) dialog.showModal();
}

export function trackGoogleAdsLead(kind, requestId) {
  if (!loaded || preference !== 'granted' || privacySignal() ||
      (kind !== 'buyer' && kind !== 'seller') || !/^[a-f\d-]{36}$/i.test(requestId)) return;
  const key = kind + ':' + requestId;
  if (reported.has(key)) return;
  try {
    window.gtag('event', 'conversion', { send_to: config.tagId + '/' + config[kind], transaction_id: requestId });
    reported.add(key);
  } catch { /* Measurement should never interrupt a confirmed enquiry. */ }
}

// Custom seller funnel events share the existing consent UI and Google tag.
// A GA4 destination is optional; no events are queued retroactively without consent.
export function sellerMeasurementAllowed(){return loaded&&analyticsLoaded&&preference==='granted'&&sellerPreference==='granted'&&!privacySignal()&&location.origin===config?.origin;}
const sellerEvents=new Set(['seller_popup_impression','seller_popup_dismissed','seller_popup_cta_clicked']);
export function trackSellerPopupEvent(event,details={}){
 if(!sellerMeasurementAllowed()||!sellerEvents.has(event))return false;
 try{
  window.gtag('event',event,{send_to:config.analyticsId,...sellerEventContext(),popup_id:'first_month_free_v1',placement:details.placement==='mobile'?'mobile':'desktop',language:['fr','en','zh'].includes(details.language)?details.language:'fr'});
  if(event==='seller_popup_cta_clicked')try{sessionStorage.setItem('seller-popup-attribution:v1',String(Date.now()));}catch{}
  return true;
 }catch{return false;}
}
export function trackSellerFunnelEvent(event,language){
 if(!sellerMeasurementAllowed()||!['seller_listing_started','seller_offer_cta_clicked'].includes(event))return false;
 try {
  window.gtag('event',event,{send_to:config.analyticsId,...sellerEventContext(),
    language:['fr','en','zh'].includes(language)?language:'fr'});
  return true;
 } catch { return false; }
}
export function trackSellerListingSubmitted(requestId){
 if(!sellerMeasurementAllowed()||!/^[a-f\d-]{36}$/i.test(requestId))return;
 const key='seller_listing_submitted:'+requestId;if(reported.has(key))return;
 let source='other';
 try{const at=Number(sessionStorage.getItem('seller-popup-attribution:v1'));if(at>0&&at<=Date.now()&&Date.now()-at<30*60*1000)source='seller_popup';}catch{}
 try{window.gtag('event','seller_listing_submitted',{send_to:config.analyticsId,...sellerEventContext(),popup_id:'first_month_free_v1',submission_source:source,transaction_id:requestId});reported.add(key);try{sessionStorage.removeItem('seller-popup-attribution:v1');}catch{}}catch{}
}

const newsletterEvents=new Set(['newsletter_banner_view','newsletter_banner_dismiss','newsletter_banner_submit','newsletter_banner_success','newsletter_banner_error']);
export function trackNewsletterEvent(event,language){
 if(!sellerMeasurementAllowed()||!newsletterEvents.has(event))return false;
 try{window.gtag('event',event,{send_to:config.analyticsId,language:['fr','en','zh'].includes(language)?language:'fr',banner_id:'buyer_newsletter_v1',page_location:location.origin+'/',page_referrer:''});return true;}catch{return false;}
}
