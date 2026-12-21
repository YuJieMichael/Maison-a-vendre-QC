import {backendConfigured} from './backend-config';
import {readSourceForEvent} from './acquisition-source';

const ledgerKey='propriete-en-vente:metric-window:v1';
const lifetime=30*60*1000;
export const engagementEvents=["site_search","search_no_results","listing_impression","favorite_saved","comparison_open","viewing_start","seller_start","calculator_use","newsletter_signup_start","specialist_motel_referral","specialist_daycare_referral"] as const;
export type EngagementEvent=typeof engagementEvents[number];
type MetricEvent='site_visit'|'property_view'|EngagementEvent;
type Ledger={started:number;visit:boolean;properties:string[];engagement?:string[]};
let memory:Ledger|null=null;
let storageFailed=false;
const pending=new Set<string>();

/** Aggregate event counts, never unique visitors. No URL, account ID or form text is sent. */
export function automaticMetricsAllowed(){
  return backendConfigured&&location.origin==='https://maisonavendreqc.ca'
    &&new URLSearchParams(location.search).get('qa')!=='1'
    &&navigator.doNotTrack!=='1'&&navigator.doNotTrack!=='yes'
    &&!(navigator as Navigator&{globalPrivacyControl?:boolean}).globalPrivacyControl;
}
function readLedger():Ledger{
  const now=Date.now();let candidate:unknown=memory;
  if(!storageFailed)try{const raw=sessionStorage.getItem(ledgerKey);if(raw&&raw.length<16000)candidate=JSON.parse(raw);}catch{storageFailed=true;}
  const value=candidate as Ledger|null;
  if(value&&Number.isFinite(value.started)&&value.started<=now+1000&&now-value.started<lifetime&&typeof value.visit==='boolean'&&Array.isArray(value.properties)){
    return {started:value.started,visit:value.visit,properties:value.properties.filter((ref):ref is string=>typeof ref==='string'&&/^\d{1,36}$/.test(ref)).slice(0,100),...(Array.isArray(value.engagement)?{engagement:value.engagement.filter((marker):marker is string=>typeof marker==='string'&&/^[a-z_]+:\d{0,36}$/.test(marker)).slice(0,200)}:{})};
  }
  return {started:now,visit:false,properties:[]};
}
function saveLedger(value:Ledger){memory=value;try{sessionStorage.setItem(ledgerKey,JSON.stringify(value));storageFailed=false;}catch{storageFailed=true;}}
async function record(event:MetricEvent,reference='',repeatable=false){
  const propertyEvent=event==='property_view'||event==='listing_impression'||event==='favorite_saved';
  if(!automaticMetricsAllowed()||(propertyEvent?!/^\d{1,36}$/.test(reference):reference!==''))return;
  const ledger=readLedger();
  const marker=event==='site_visit'?'visit':event==='property_view'?reference:`${event}:${reference}`;
  const recorded=event==='site_visit'?ledger.visit:event==='property_view'?ledger.properties.includes(reference):ledger.engagement?.includes(marker);
  if(pending.has(marker)||(!repeatable&&recorded))return;
  // A bounded tab ledger prevents rerenders, auth restoration and refreshes
  // from becoming extra events. It contains no identifier for a person.
  if(event==='property_view'&&ledger.properties.length>=100)return;
  if(!repeatable&&event!=='site_visit'&&event!=='property_view'&&(ledger.engagement?.length??0)>=200)return;
  pending.add(marker);
  if(!repeatable){
    if(event==='site_visit')ledger.visit=true;
    else if(event==='property_view')ledger.properties.push(reference);
    else (ledger.engagement??=[]).push(marker);
    saveLedger(ledger);
  }
  try{
    const response=await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/record-traffic`,{
      method:'POST',headers:{'Content-Type':'application/json',apikey:import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY},
      body:JSON.stringify({event,source:readSourceForEvent().source,reference}),keepalive:true,signal:AbortSignal.timeout(5000),
    });
    const result=await response.json();
    if(!response.ok||result.ok!==true)throw Error('not_recorded');
  }catch{
    // Leave normal navigation untouched. A later visit can retry a failed event.
    const current=readLedger();
    if(!repeatable&&current.started===ledger.started){
      if(event==='site_visit')current.visit=false;
      else if(event==='property_view')current.properties=current.properties.filter(ref=>ref!==reference);
      else current.engagement=current.engagement?.filter(value=>value!==marker);
      saveLedger(current);
    }
  }finally{pending.delete(marker);}
}
export const trackSiteVisit=()=>record('site_visit');
export const trackPropertyView=(reference:string)=>record('property_view',reference);
export function trackEngagement(event:EngagementEvent,reference='',repeatable=false){
  if(!engagementEvents.includes(event))return Promise.resolve();
  return record(event,reference,repeatable&&(event==='site_search'||event==='search_no_results'));
}

// One observer for all visible listing cards. Never send unpublished/demo IDs.
const impressionReferences=new WeakMap<Element,string>();
let impressionObserver:IntersectionObserver|undefined;
export function observeListingImpression(element:Element,reference:string){
  if(!automaticMetricsAllowed()||!/^\d{1,36}$/.test(reference)||typeof IntersectionObserver==='undefined')return;
  impressionObserver??=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting||entry.intersectionRatio<0.5)continue;
      const ref=impressionReferences.get(entry.target);
      impressionObserver?.unobserve(entry.target);
      impressionReferences.delete(entry.target);
      if(ref)void trackEngagement('listing_impression',ref);
    }
  },{threshold:0.5});
  impressionReferences.set(element,reference);
  impressionObserver.observe(element);
  return ()=>{impressionReferences.delete(element);impressionObserver?.unobserve(element);};
}

/** Confirmed enquiries are counted operationally by the server, once per request UUID. */
export function enquiryAnalyticsSource(){return automaticMetricsAllowed()?readSourceForEvent().source:'unknown';}
