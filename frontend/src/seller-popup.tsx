import {useEffect,useRef,useState} from 'react';
import {ArrowRight,Gift,HousePlus,ShieldCheck,X} from 'lucide-react';
import type {Language} from './seller-copy';
import {sellerPopupCopy} from './seller-popup-copy';
import {advanceSellerPopupClock,readSellerPopupSession,saveSellerPopupSession,sellerPopupDelay} from './lib/seller-popup-session';
import {trackSellerPopupEvent} from './lib/google-ads-measurement.mjs';
import './seller-popup.css';

function visible(element:Element){const r=element.getBoundingClientRect(),style=getComputedStyle(element);return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&style.visibility!=='hidden'&&style.display!=='none'&&Number(style.opacity)!==0;}
export function sellerPopupPlacement(popup?: HTMLDialogElement | null){
 const mobile=innerWidth<=600;
 // Small landscape windows and the virtual keyboard should never be crowded.
 if(innerHeight<(mobile?620:500)||(window.visualViewport&&window.visualViewport.height<innerHeight*.8))return null;
 if(document.activeElement?.matches('input,textarea,select,[contenteditable="true"]'))return null;
 const blockers='dialog[open],[aria-modal="true"],[role="dialog"],.main-nav.is-open,.resources-menu[open],.compare-bar,.property-contact-mobile,[data-cookie-banner],[data-seller-popup-blocker]';
 if([...document.querySelectorAll(blockers)].some(element=>element!==popup&&visible(element)))return null;
 return {mobile};
}
export function SellerPopup({lang,eligible}:{lang:Language;eligible:boolean}){
 const [show,setShow]=useState(false);
 const allowed=useRef(eligible);allowed.current=eligible;
 const language=useRef(lang);language.current=lang;
 const card=useRef<HTMLDialogElement>(null),shown=useRef(false);
 const placement=useRef<'desktop'|'mobile'>('desktop');
 const refresh=useRef<()=>void>(()=>{});
 useEffect(()=>{
  let session=readSellerPopupSession(),last=performance.now(),wasActive=false,finished=session.shown;
  if(finished)return;
  let interval=0;
  const update=()=>{
   if(finished&&!shown.current){clearInterval(interval);return;}
   const now=performance.now();session=advanceSellerPopupClock(session,now-last,wasActive);last=now;
   const position=sellerPopupPlacement(card.current);
   const active=allowed.current&&document.visibilityState==='visible'&&document.hasFocus()&&position!==null;
   wasActive=active&&!finished;
   if(shown.current){
    if(!allowed.current||!position){shown.current=false;setShow(false);}
    return;
   }
   if(finished)return;
   if(session.elapsed>=sellerPopupDelay&&active&&position){
    session={...session,shown:true};finished=true;
    if(!saveSellerPopupSession(session))return;
    placement.current=position.mobile?'mobile':'desktop';shown.current=true;setShow(true);
    trackSellerPopupEvent('seller_popup_impression',{language:language.current,placement:placement.current});
   }
  };
  refresh.current=update;
  update();
  interval=window.setInterval(update,250);
  const save=()=>{update();saveSellerPopupSession(session);};
  const focus=()=>update();
  window.addEventListener('pagehide',save);window.addEventListener('blur',save);window.addEventListener('focus',focus);
  document.addEventListener('visibilitychange',save);document.addEventListener('focusin',focus);
  return()=>{save();clearInterval(interval);window.removeEventListener('pagehide',save);window.removeEventListener('blur',save);window.removeEventListener('focus',focus);document.removeEventListener('visibilitychange',save);document.removeEventListener('focusin',focus);};
 },[]);
 useEffect(()=>refresh.current(),[eligible]);
 useEffect(()=>{
  const dialog=card.current;
  if(!show||!eligible||!dialog)return;
  dialog.showModal();
  return ()=>{if(dialog.open)dialog.close();};
 },[show,eligible]);
 function hide(){
  shown.current=false;
  card.current?.close();
  setShow(false);
 }
 function dismiss(){
  hide();
  trackSellerPopupEvent('seller_popup_dismissed',{language:lang,placement:placement.current});
 }
 if(!show||!eligible)return null;
 const c=sellerPopupCopy[lang];
 return <dialog ref={card} className="seller-popup" aria-labelledby="seller-popup-title" aria-describedby="seller-popup-description"
   onCancel={event=>{event.preventDefault();dismiss();}}
   onClick={event=>{
     if(event.target!==event.currentTarget)return;
     const bounds=event.currentTarget.getBoundingClientRect();
     if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom)dismiss();
   }}>
  <button type="button" className="seller-popup-dismiss" aria-label={c.dismiss} onClick={dismiss}><X size={20} aria-hidden="true"/></button>
  <img className="seller-popup-photo" src="/centris/27777524/001.webp" alt="" decoding="async"/>
  <div className="seller-popup-content">
   <span className="seller-popup-badge"><Gift size={17} aria-hidden="true"/>{c.badge}</span>
   <h2 id="seller-popup-title">{c.headline}</h2>
   <p id="seller-popup-description" className="seller-popup-description">{c.description}</p>
   <a className="seller-popup-cta" href="#publier" onClick={()=>{
     trackSellerPopupEvent('seller_popup_cta_clicked',{language:lang,placement:placement.current});
     hide();
   }}><HousePlus size={21} aria-hidden="true"/><span>{c.cta}</span><ArrowRight size={18} aria-hidden="true"/></a>
   <p className="seller-popup-support"><ShieldCheck size={17} aria-hidden="true"/>{c.support}</p>
  </div>
 </dialog>;
}
