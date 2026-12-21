import {useEffect,useRef,useState} from 'react';
import {faqPath,faqLabel} from './faq-routes';
import {resourceHubPath} from './resource-articles';
import {welcomeTaxPath,welcomeTaxSeo} from './seo';
import type {Language} from './seller-copy';

const labels = {fr:'Ressources',en:'Resources',zh:'资源'};
const articles = {fr:'Articles et guides',en:'Articles and guides',zh:'文章与指南'};

export function ResourcesMenu({lang,active,onNavigate}:{lang:Language;active:boolean;onNavigate:()=>void}){
 const ref=useRef<HTMLDetailsElement>(null);
 const trigger=useRef<HTMLElement>(null);
 const [open,setOpen]=useState(false);
 useEffect(()=>{
  if(!open)return;
  const outside=(event:PointerEvent)=>{
   if(event.target instanceof Node&&!ref.current?.contains(event.target))setOpen(false);
  };
  const escape=(event:KeyboardEvent)=>{
   if(event.key!=='Escape')return;
   event.preventDefault();
   setOpen(false);
   trigger.current?.focus();
  };
  document.addEventListener('pointerdown',outside);
  document.addEventListener('keydown',escape,true);
  return()=>{
   document.removeEventListener('pointerdown',outside);
   document.removeEventListener('keydown',escape,true);
  };
 },[open]);
 const close=()=>{setOpen(false);onNavigate();};
 return <>
  <a className="mobile-resource-link" href={resourceHubPath(lang)} onClick={onNavigate}>{labels[lang]}</a>
  <a className="mobile-resource-link" href={faqPath(lang)} onClick={onNavigate}>{lang==='zh' ? faqLabel[lang] : 'FAQ'}</a>
  <a className="mobile-resource-link" href={welcomeTaxPath(lang)} onClick={onNavigate}>{welcomeTaxSeo[lang].heading}</a>
  <details ref={ref} open={open} className={`resources-menu${active?' is-current':''}`}
  onPointerEnter={event=>{if(event.pointerType==='mouse'&&matchMedia('(min-width: 901px) and (hover: hover)').matches)setOpen(true);}}
  onPointerLeave={event=>{
   if(event.pointerType==='mouse'&&matchMedia('(min-width: 901px) and (hover: hover)').matches
    &&!event.currentTarget.querySelector(':focus-visible, .resources-dropdown :focus'))setOpen(false);
  }}
  onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setOpen(false);}}>
  <summary ref={trigger} onClick={event=>{event.preventDefault();setOpen(true);}}
   onKeyDown={event=>{if(event.key==='ArrowDown'){event.preventDefault();setOpen(true);requestAnimationFrame(()=>ref.current?.querySelector('a')?.focus());}}}>{labels[lang]}</summary>
  <div className="resources-dropdown">
   <a href={resourceHubPath(lang)} onClick={close}>{articles[lang]}</a>
   <a href={faqPath(lang)} onClick={close}>{faqLabel[lang]}</a>
   <a href={welcomeTaxPath(lang)} onClick={close}>{welcomeTaxSeo[lang].heading}</a>
  </div>
 </details></>;
}
