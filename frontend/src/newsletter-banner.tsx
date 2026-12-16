import {useEffect,useRef,useState,type FormEvent} from 'react';
import {X,ArrowRight,Check} from 'lucide-react';
import type {Language} from './seller-copy';
import {newsletterCopy} from './newsletter-copy';
import {newsletterSuppressed,suppressNewsletter} from './lib/newsletter-session';
import {trackNewsletterEvent} from './lib/google-ads-measurement.mjs';
import {homePath} from './seo';
import './newsletter-banner.css';
export type NewsletterSignup={email:string;language:Language;consent:true;source:'buyer_banner';page:string};
// Connect a real server adapter here later. Only a confirmed subscription may return subscribed:true.
export type NewsletterSubscribe=(signup:NewsletterSignup)=>Promise<{subscribed:true}>;
function visible(element:Element){const box=element.getBoundingClientRect();const style=getComputedStyle(element);return box.width>0&&box.height>0&&style.visibility!=='hidden'&&style.display!=='none';}
export function newsletterBlocked(card:HTMLElement|null){
 if(document.visibilityState!=='visible')return true;
 const focused=document.activeElement;
 if(focused&&!card?.contains(focused)&&focused.matches('input,textarea,select,[contenteditable="true"],form button'))return true;
 return [...document.querySelectorAll('dialog[open],[aria-modal="true"],[role="dialog"],[data-cookie-banner],[data-promotional-banner],.resources-menu[open],.main-nav.is-open,.property-contact-mobile,.compare-bar')].some(node=>node!==card&&visible(node));
}
export function NewsletterBanner({lang,eligible,subscribe}:{lang:Language;eligible:boolean;subscribe?:NewsletterSubscribe}){
 const c=newsletterCopy[lang],card=useRef<HTMLElement>(null),viewed=useRef(false),inflight=useRef(false);
 const [blocked,setBlocked]=useState(true),[dismissed,setDismissed]=useState(false);
 const [email,setEmail]=useState(''),[consent,setConsent]=useState(false),[state,setState]=useState<'idle'|'sending'|'success'>('idle'),[error,setError]=useState(false),[busyLabel,setBusyLabel]=useState(false);
 useEffect(()=>{const check=()=>setBlocked(newsletterBlocked(card.current)||(state!=='success'&&newsletterSuppressed()));check();const timer=setInterval(check,500);document.addEventListener('focusin',check);document.addEventListener('visibilitychange',check);window.addEventListener('storage',check);return()=>{clearInterval(timer);document.removeEventListener('focusin',check);document.removeEventListener('visibilitychange',check);window.removeEventListener('storage',check);};},[state]);
 useEffect(()=>{if(state!=='sending'){setBusyLabel(false);return;}const timer=setTimeout(()=>setBusyLabel(true),180);return()=>clearTimeout(timer);},[state]);
 const show=eligible&&!blocked&&!dismissed;
 useEffect(()=>{if(show&&!viewed.current){viewed.current=true;trackNewsletterEvent('newsletter_banner_view',lang);}},[show,lang]);
 function dismiss(){if(state!=='success')suppressNewsletter();setDismissed(true);trackNewsletterEvent('newsletter_banner_dismiss',lang);}
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(inflight.current||!consent||!event.currentTarget.reportValidity())return;
  trackNewsletterEvent('newsletter_banner_submit',lang);setError(false);
  if(!subscribe){setError(true);trackNewsletterEvent('newsletter_banner_error',lang);return;}
  inflight.current=true;setState('sending');
  try{const result=await subscribe({email:email.trim().toLowerCase(),language:lang,consent:true,source:'buyer_banner',page:location.pathname});if(result?.subscribed!==true)throw Error('unconfirmed');suppressNewsletter(true);setState('success');setEmail('');trackNewsletterEvent('newsletter_banner_success',lang);}
  catch{setState('idle');setError(true);trackNewsletterEvent('newsletter_banner_error',lang);}
  finally{inflight.current=false;}
 }
 if(dismissed)return null;
 return <aside ref={card} hidden={!show} className="newsletter-banner" data-promotional-banner data-seller-popup-blocker aria-labelledby="newsletter-title" onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();dismiss();}}}>
  <button type="button" className="newsletter-close" onClick={dismiss} aria-label={c.dismiss}><X size={19} aria-hidden="true"/></button>
  <span className="newsletter-eyebrow">Maison à vendre QC</span>
  {state==='success'?<div role="status" className="newsletter-success"><Check size={28} aria-hidden="true"/><h2 id="newsletter-title">{c.success}</h2><p>{c.confirmation}</p></div>:<>
   <h2 id="newsletter-title">{c.title}</h2><p>{c.description}</p>
   <form onSubmit={submit} aria-busy={state==='sending'}>
    <label className="newsletter-email"><span>{c.email}</span><input type="email" autoComplete="email" inputMode="email" required maxLength={254} placeholder={c.email} value={email} onChange={e=>{setEmail(e.target.value);setError(false);}}/></label>
    <label className="newsletter-consent"><input type="checkbox" required checked={consent} onChange={e=>setConsent(e.target.checked)}/><span>{c.consent}</span></label>
    <button type="submit" className="newsletter-submit" disabled={state==='sending'}>{busyLabel?c.sending:c.cta}<ArrowRight size={17} aria-hidden="true"/></button>
    {error&&<p className="newsletter-error" role="alert">{c.error}</p>}
   </form><p className="newsletter-micro">{c.micro}</p>
  </>}
  <div className="newsletter-footer">Maison à vendre QC · <a href={homePath(lang)+'#privacy'}>{c.privacy}</a></div>
 </aside>;
}

