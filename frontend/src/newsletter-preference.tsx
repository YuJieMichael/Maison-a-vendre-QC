import {useRef,useState} from 'react';
import type {Language} from './seller-copy';
import {updateNewsletter} from './lib/newsletter-api';
import {suppressNewsletter} from './lib/newsletter-session';
import {homePath} from './seo';

const copy={
  fr:{confirm:'Confirmer les alertes immobilières',unsubscribe:'Se désabonner des alertes immobilières',confirmButton:'Confirmer mon abonnement',unsubscribeButton:'Me désabonner',confirmSuccess:'Votre abonnement est confirmé.',unsubscribeSuccess:'Vous êtes désabonné.',invalid:'Ce lien est invalide ou a expiré. Vous pouvez demander un nouveau lien depuis le site.',error:'La demande n’a pas abouti. Veuillez réessayer.',busy:'En cours…',home:'Retour à l’accueil'},
  en:{confirm:'Confirm property alerts',unsubscribe:'Unsubscribe from property alerts',confirmButton:'Confirm my subscription',unsubscribeButton:'Unsubscribe',confirmSuccess:'Your subscription is confirmed.',unsubscribeSuccess:'You are unsubscribed.',invalid:'This link is invalid or expired. Request a new link on the site.',error:'The request could not be completed. Please try again.',busy:'Working…',home:'Return home'},
  zh:{confirm:'确认房产提醒订阅',unsubscribe:'取消房产提醒订阅',confirmButton:'确认订阅',unsubscribeButton:'取消订阅',confirmSuccess:'订阅已确认。',unsubscribeSuccess:'您已退订。',invalid:'链接无效或已过期，请在网站重新申请。',error:'未能完成请求，请重试。',busy:'正在处理…',home:'返回首页'},
};
export function NewsletterPreference({lang,hash}:{lang:Language;hash:string}){
  const c=copy[lang],action=hash.startsWith('#newsletter-unsubscribe')?'unsubscribe':'confirm';
  const [token]=useState(()=>new URLSearchParams(hash.split('?')[1]||'').get('token')||'');
  const [state,setState]=useState<'idle'|'busy'|'success'|'invalid'|'error'>(/^[a-f0-9]{64}$/.test(token)?'idle':'invalid');
  const busy=useRef(false);
  async function submit(){
    if(busy.current)return;
    busy.current=true;setState('busy');
    try{
      const result=await updateNewsletter(action,token);
      setState(result);
      if(result==='success'&&action==='confirm')suppressNewsletter(true);
      if(result==='success'&&action==='unsubscribe'){
        try{localStorage.removeItem('buyer-newsletter-suppression:v1');}catch{}
      }
    }finally{busy.current=false;}
  }
  return <section className="legal-page"><h1>{c[action]}</h1>
    {(state==='idle'||state==='busy'||state==='error')&&<button className="home-editorial-action is-solid" type="button" disabled={state==='busy'} onClick={()=>void submit()}>{state==='busy'?c.busy:action==='confirm'?c.confirmButton:c.unsubscribeButton}</button>}
    {state==='success'&&<p role="status">{action==='confirm'?c.confirmSuccess:c.unsubscribeSuccess}</p>}
    {(state==='invalid'||state==='error')&&<p role="alert">{c[state]}</p>}
    <p><a href={homePath(lang)}>{c.home}</a></p>
  </section>;
}
