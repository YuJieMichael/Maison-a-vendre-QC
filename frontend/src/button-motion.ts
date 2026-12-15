import {useEffect} from 'react';
import './button-motion.css';

// Keep the browser's native focus, submission and navigation timing.
export function useButtonMotion(enabled:boolean){
 useEffect(()=>{
  if(!enabled||!window.matchMedia||!Element.prototype.animate)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const active=new Map<Element,Animation>();
  function stop(){for(const a of active.values())a.cancel();active.clear()}
  function play(node:Element,frames:Keyframe[],duration:number){
   active.get(node)?.cancel();
   const a=node.animate(frames,{duration,easing:'cubic-bezier(.22,.72,.33,1)'});
   active.set(node,a);
   a.onfinish=a.oncancel=()=>{if(active.get(node)===a)active.delete(node)};
  }
  function activate(event:MouseEvent){
   if(reduced.matches||!(event.target instanceof Element))return;
   const button=event.target.closest<HTMLElement>('button,summary,.home-cities a,.home-editorial-action,.catalogue-cta,.property-type-tabs a,.home-collection-link,.language-switch a');
   if(!button?.closest('#root')||button.matches(':disabled,[aria-disabled=true]'))return;
   const tab=button.querySelector('.mode-rule');
   if(tab){
    const previous=button.parentElement?.querySelector('[aria-pressed=true] .mode-rule');
    if(previous&&previous!==tab){
     const from=previous.getBoundingClientRect(),to=tab.getBoundingClientRect();
     if(to.width)play(tab,[
      {transform:'translateX('+(from.left-to.left)+'px) scaleX('+from.width/to.width+')'},
      {transform:'translateX(0) scaleX(1)'}
     ],360);
    }
   }
   const compact=button.matches('.save-property,.menu-button,.show-play,.dock-search button,.home-listing-indicator,.phone-show-controls button');
   const wide=button.matches('summary,.home-collection-link');
   play(button,[
    {scale:compact?'.84':wide?'.988':'.949'},
    {scale:compact?'1.065':wide?'1.003':'1.018',offset:.56},
    {scale:'1'}
   ],compact?310:270);
   if(button.matches('.save-property')&&button.getAttribute('aria-pressed')==='false'){
    const ring=button.querySelector('.favorite-ring');
    if(ring)play(ring,[{scale:'.48',opacity:.9},{scale:'1.4',opacity:0}],420);
   }
  }
  document.addEventListener('click',activate,true);
  reduced.addEventListener?.('change',stop);
  return ()=>{stop();document.removeEventListener('click',activate,true);reduced.removeEventListener?.('change',stop)};
 },[enabled]);
}
