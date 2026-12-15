import {useEffect,useRef,useState,type TouchEvent} from 'react';
import {Pause,Play} from 'lucide-react';
import type {Language} from './seller-copy';
import './showcase.css';

const copy = {
 en:['Pause slideshow','Play slideshow','Show photo'],
 fr:['Suspendre le diaporama','Lire le diaporama','Afficher la photo'],
 zh:['暂停幻灯片','播放幻灯片','查看照片']
};

// Animate only the visible showcase. The progress line doubles as the clock.
export function useShowcase(count:number, phone=false){
 const host=useRef<HTMLDivElement>(null);
 const [index,setIndex]=useState(0);
 const [visible,setVisible]=useState(false);
 const [paused,setPaused]=useState(false);
 const [reduced,setReduced]=useState(true);
 const [hover,setHover]=useState(false);
 const start=useRef<[number,number]|null>(null);
 const position=index%Math.max(count,1);
 const select=(n:number)=>{setPaused(true);setIndex((n+count)%count)};
 useEffect(()=>{
  const el=host.current;
  if(!el||count<2||!window.IntersectionObserver||!window.matchMedia)return;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const size=matchMedia(phone?'(max-width:600px)':'(min-width:601px)');
  let shown=false;
  function sync(){setReduced(motion.matches);setVisible(shown&&size.matches&&!document.hidden)}
  const observer=new IntersectionObserver(([entry])=>{shown=entry.intersectionRatio>=.45;sync()},{threshold:[.45]});
  observer.observe(el);
  motion.addEventListener('change',sync);size.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  return ()=>{observer.disconnect();motion.removeEventListener('change',sync);size.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync)};
 },[count,phone]);
 const running=visible&&!paused&&!hover&&!reduced&&count>1;
 const touch={
  onTouchStart:(e:TouchEvent)=>{const t=e.touches[0];start.current=e.touches.length===1?[t.clientX,t.clientY]:null},
  onTouchEnd:(e:TouchEvent)=>{
   if(!start.current||count<2)return;
   const t=e.changedTouches[0],dx=t.clientX-start.current[0],dy=t.clientY-start.current[1];
   start.current=null;
   if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5){e.preventDefault();select(position+(dx<0?1:-1))}
  }
 };
 return {host,position,running,select,touch,paused,reduced,
  hover:(value:boolean)=>setHover(value),pause:()=>setPaused(true),toggle:()=>setPaused(v=>!v),
  next:()=>{if(running)setIndex((position+1)%count)}};
}

export function ShowcaseProgress({show}:{show:ReturnType<typeof useShowcase>}){
 return show.reduced?null:<span key={show.position} className="show-clock" aria-hidden="true" onAnimationEnd={show.next}/>;
}

function Playback({show,lang}:{show:ReturnType<typeof useShowcase>;lang:Language}){
 const label=copy[lang][show.paused?1:0];
 return show.reduced?null:<>
  <button type="button" className="show-play" aria-label={label} title={label} onClick={show.toggle}>
   {show.paused?<Play size={16}/>:<Pause size={16}/>}
  </button>
  <ShowcaseProgress show={show}/>
 </>;
}

export function PhoneControls({show,lang,count}:{show:ReturnType<typeof useShowcase>;lang:Language;count:number}){
 return <div className="phone-show-controls">
  <Playback show={show} lang={lang}/>
  {Array.from({length:count},(_,i)=><button key={i} type="button" aria-label={copy[lang][2]+' '+(i+1)+' / '+count} aria-pressed={show.position===i} onClick={()=>show.select(i)}/>)}
 </div>
}
