import {useEffect,useImperativeHandle,useRef,useState,type Ref} from 'react';
import {ExternalLink,Play,Rotate3D,X} from 'lucide-react';
import {virtualTour} from './lib/virtual-tour';
import type {Language} from './seller-copy';
import './property-tour.css';

const copy={
  fr:{title:'Visite virtuelle 360°',start:'Commencer la visite',close:'Fermer la visite',external:'Ouvrir sur le site du fournisseur',hint:'Explorez la propriété à votre rythme. Le service externe se charge uniquement lorsque vous démarrez la visite.',loading:'Ouverture de la visite…',fallback:'Si la visite ne s’affiche pas, ouvrez-la sur le site du fournisseur.'},
  en:{title:'360° virtual tour',start:'Start the tour',close:'Close the tour',external:'Open on the provider’s website',hint:'Explore the property at your own pace. The external service loads only when you start the tour.',loading:'Opening the tour…',fallback:'If the tour does not appear, open it on the provider’s website.'},
  zh:{title:'360° 实景看房',start:'开始看房',close:'关闭看房',external:'在服务商网站打开',hint:'按自己的节奏探索房源，点击开始后才会加载外部看房服务。',loading:'正在打开看房…',fallback:'如无法显示，请在服务商网站打开。'},
};
const videoCopy={
  fr:{title:'Vidéo de la propriété',start:'Voir la vidéo',close:'Fermer la vidéo',external:'Voir sur YouTube',hint:'Découvrez la propriété en vidéo.',loading:'Chargement de la vidéo…',fallback:'En cas de problème de lecture, ouvrez la vidéo sur YouTube.'},
  en:{title:'Property video',start:'Watch video',close:'Close video',external:'Watch on YouTube',hint:'Watch a video of this property.',loading:'Loading video…',fallback:'If the video cannot play here, open it on YouTube.'},
  zh:{title:'房屋视频',start:'观看视频',close:'关闭视频',external:'在 YouTube 观看',hint:'通过视频了解这套房屋。',loading:'正在加载视频…',fallback:'如果无法在此播放，可以在 YouTube 观看。'},
};
export type PropertyTourControls={open:()=>void};
export function PropertyTour({url,lang,controls}:{url?:string;lang:Language;controls?:Ref<PropertyTourControls>}) {
  const tour=virtualTour(url),isVideo=tour?.provider==='YouTube',c=isVideo?videoCopy[lang]:copy[lang],Icon=isVideo?Play:Rotate3D;
  const [started,setStarted]=useState(false),[loaded,setLoaded]=useState(false);
  const start=useRef<HTMLButtonElement>(null),close=useRef<HTMLButtonElement>(null);
  const section=useRef<HTMLElement>(null);
  useEffect(()=>{setStarted(false);setLoaded(false);},[url]);
  useImperativeHandle(controls,()=>({open(){if(!tour)return;setStarted(true);section.current?.scrollIntoView({block:'start',behavior:'instant'});close.current?.focus({preventScroll:true});}}),[tour?.url]);
  useEffect(()=>{if(started)close.current?.focus({preventScroll:true});},[started]);
  if(!tour)return null;
  return <section ref={section} id="property-tour" className="property-tour" aria-label={c.title}>
    <div className="property-tour-heading"><div><span className="eyebrow">{tour.provider}</span><h2><Icon aria-hidden="true"/>{c.title}</h2></div>
      {started&&<button ref={close} type="button" onClick={()=>{setStarted(false);setLoaded(false);requestAnimationFrame(()=>start.current?.focus({preventScroll:true}));}}><X aria-hidden="true"/>{c.close}</button>}</div>
    {started?<><div className="property-tour-frame">{!loaded&&<p role="status">{c.loading}</p>}<iframe src={tour.embedUrl||tour.url} title={c.title} onLoad={()=>setLoaded(true)} allow={isVideo?'fullscreen; picture-in-picture; encrypted-media':'fullscreen; xr-spatial-tracking; gyroscope; accelerometer'} allowFullScreen referrerPolicy={isVideo?'strict-origin-when-cross-origin':'no-referrer'}/></div><p>{c.fallback}</p></>:<><p>{c.hint}</p><button className="catalogue-cta" ref={start} type="button" onClick={()=>setStarted(true)}><Icon aria-hidden="true"/>{c.start}</button></>}
    <a href={tour.url} target="_blank" rel="noopener noreferrer">{c.external}<ExternalLink aria-hidden="true"/></a>
  </section>;
}
