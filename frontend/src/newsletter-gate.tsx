import {lazy,Suspense,useEffect,useState} from 'react';
import type {Language} from './seller-copy';
import {advanceNewsletterTime,newsletterDelay,newsletterSuppressed,readNewsletterTime,saveNewsletterTime} from './lib/newsletter-session';
const Banner=lazy(()=>import('./newsletter-banner').then(m=>({default:m.NewsletterBanner})));
export function NewsletterGate({lang,eligible}:{lang:Language;eligible:boolean}){
 const [ready,setReady]=useState(false);
 useEffect(()=>{
  if(newsletterSuppressed())return;
  let elapsed=readNewsletterTime();if(elapsed===null)return;
  let last=performance.now(),visible=document.visibilityState==='visible';
  const tick=()=>{const now=performance.now();elapsed=advanceNewsletterTime(elapsed!,now-last,visible);last=now;visible=document.visibilityState==='visible';if(!saveNewsletterTime(elapsed))return;setReady(previous=>previous||(elapsed!>=newsletterDelay&&!newsletterSuppressed()));};
  const timer=setInterval(tick,1000);document.addEventListener('visibilitychange',tick);window.addEventListener('pagehide',tick);window.addEventListener('storage',tick);
  return()=>{tick();clearInterval(timer);document.removeEventListener('visibilitychange',tick);window.removeEventListener('pagehide',tick);window.removeEventListener('storage',tick);};
 },[]);
 return ready?<Suspense fallback={null}><Banner lang={lang} eligible={eligible}/></Suspense>:null;
}
