import {backendConfigured} from './backend-config';
import type {NewsletterSignup,NewsletterSubscriptionResult} from '../newsletter-banner';

export type NewsletterSender={name:string;mailingAddress:string;email:string};
async function request(body:Record<string,unknown>){
  if(!backendConfigured)return null;
  try{
    const response=await fetch(import.meta.env.VITE_SUPABASE_URL+'/functions/v1/maison-newsletter',{
      method:'POST',headers:{'Content-Type':'application/json',apikey:import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY},
      body:JSON.stringify(body),signal:AbortSignal.timeout(12000),
    });
    const data=await response.json() as Record<string,unknown>;
    return {ok:response.ok,data};
  }catch{return null;}
}
export async function newsletterSender():Promise<NewsletterSender|null>{
  const result=await request({action:'status'});
  const sender=result?.data.sender as NewsletterSender|undefined;
  return result?.ok&&result.data.available===true&&typeof sender?.name==='string'&&typeof sender.mailingAddress==='string'&&typeof sender.email==='string'?sender:null;
}
export async function subscribeNewsletter(signup:NewsletterSignup):Promise<NewsletterSubscriptionResult>{
  const result=await request({action:'signup',email:signup.email,language:signup.language,consent:signup.consent});
  if(result?.ok&&result.data.status==='pending')return {status:'pending'};
  return {status:result?.data.status==='unavailable'?'unavailable':'error'};
}
export async function updateNewsletter(action:'confirm'|'unsubscribe',token:string){
  const result=await request({action,token});
  return result?.ok&&result.data.status===(action==='confirm'?'confirmed':'unsubscribed')?'success':result?.data.status==='invalid'?'invalid':'error';
}
