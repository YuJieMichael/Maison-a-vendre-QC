import {readSmallJson} from './invitation.ts';
import {hasValidAppKey,trafficClientHash} from './traffic-metrics.ts';

type Dependencies={
  env:(name:string)=>string|undefined;
  createClient:(url:string,key:string)=>{rpc:(name:string,args:Record<string,unknown>)=>PromiseLike<{data:unknown,error:unknown}>};
  fetch?:typeof fetch;
};
const origin='https://maisonavendreqc.ca';
const locales=['fr','en','zh'] as const;
const emailPattern=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const tokenPattern=/^[a-f0-9]{64}$/;
const randomToken=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),byte=>byte.toString(16).padStart(2,'0')).join('');
const hashToken=async(value:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),byte=>byte.toString(16).padStart(2,'0')).join('');
const messages={
  fr:{subject:'Confirmez vos alertes immobilières',intro:'Vous avez demandé les alertes de Maison à vendre QC. Confirmez votre consentement en ouvrant le lien et en sélectionnant Confirmer. Sans cette étape, aucun envoi d’alertes ne sera autorisé.',confirm:'Confirmer',unsubscribe:'Annuler ou se désabonner'},
  en:{subject:'Confirm your property alerts',intro:'You requested property alerts from Maison à vendre QC. Please open the link and select Confirm to record your consent. Alerts will only be authorized after confirmation.',confirm:'Confirm',unsubscribe:'Cancel or unsubscribe'},
  zh:{subject:'确认您的房产提醒订阅',intro:'您已申请接收 Maison à vendre QC 的房产提醒。请打开链接并选择确认，以记录您的明确同意。确认前不会启用房产提醒邮件。',confirm:'确认',unsubscribe:'取消或退订'},
};
export function createNewsletterHandler(deps:Dependencies){
  return async(request:Request):Promise<Response>=>{
    const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'content-type,apikey','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store','Referrer-Policy':'no-referrer',Vary:'Origin'};
    const reply=(status:number,body:Record<string,unknown>)=>Response.json(body,{status,headers});
    if(request.headers.get('origin')!==origin)return reply(403,{status:'error'});
    if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
    if(request.method!=='POST')return reply(405,{status:'error'});
    if(!hasValidAppKey(request,deps.env))return reply(401,{status:'error'});
    const url=deps.env('SUPABASE_URL'),secret=deps.env('SUPABASE_SERVICE_ROLE_KEY');
    const sender={name:deps.env('NEWSLETTER_BUSINESS_NAME')?.trim(),mailingAddress:deps.env('NEWSLETTER_POSTAL_ADDRESS')?.trim(),email:deps.env('NEWSLETTER_CONTACT_EMAIL')?.trim()};
    const from=deps.env('NEWSLETTER_EMAIL_FROM'),mailKey=deps.env('RESEND_API_KEY');
    const available=deps.env('NEWSLETTER_ENABLED')==='true'&&!!url&&!!secret&&!!from&&!!mailKey&&!!sender.name&&!!sender.mailingAddress&&!!sender.email&&emailPattern.test(sender.email);
    try {
      const input=await readSmallJson(request,2048) as Record<string,unknown>;
      if(!input||typeof input!=='object'||Array.isArray(input))return reply(400,{status:'error'});
      const action=input.action;
      if(action==='status'&&Object.keys(input).length===1)return reply(200,available?{available:true,sender}:{available:false});
      if(action==='confirm'||action==='unsubscribe'){
        if(Object.keys(input).length!==2||typeof input.token!=='string'||!tokenPattern.test(input.token))return reply(400,{status:'error'});
        if(!url||!secret)return reply(503,{status:'unavailable'});
        const token=action==='confirm'?await hashToken(input.token):input.token;
        const result=await deps.createClient(url,secret).rpc('update_maison_newsletter',{p_action:action,p_token:token});
        if(result.error)return reply(503,{status:'unavailable'});
        return result.data===true?reply(200,{status:action==='confirm'?'confirmed':'unsubscribed'}):reply(400,{status:'invalid'});
      }
      const email=typeof input.email==='string'?input.email.trim().toLowerCase():'';
      const language=input.language as typeof locales[number];
      if(action!=='signup'||Object.keys(input).length!==4||input.consent!==true||!locales.includes(language)||email.length>254||!emailPattern.test(email))return reply(400,{status:'error'});
      if(!available)return reply(503,{status:'unavailable'});
      const confirmation=randomToken(),unsubscribe=randomToken();
      const hash=await hashToken(confirmation);
      const ip=request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()||'unknown';
      const clientHash=await trafficClientHash(secret!+'-maison-newsletter',ip);
      const db=deps.createClient(url!,secret!);
      const result=await db.rpc('request_maison_newsletter',{p_email:email,p_language:language,p_client_hash:clientHash,p_confirmation_hash:hash,p_unsubscribe_token:unsubscribe});
      if(result.error)return reply(503,{status:'error'});
      const decision=result.data as {status?:string;unsubscribe_token?:string}|null;
      if(decision?.status==='rate_limited')return reply(429,{status:'error'});
      if(decision?.status==='pending')return reply(200,{status:'pending'});
      if(decision?.status==='busy')return reply(503,{status:'error'});
      if(decision?.status!=='send'||typeof decision.unsubscribe_token!=='string'||!tokenPattern.test(decision.unsubscribe_token))return reply(400,{status:'error'});
      const localized=messages[language];
      const confirmLink=origin+'/'+language+'/#newsletter-confirm?token='+confirmation;
      const unsubscribeLink=origin+'/'+language+'/#newsletter-unsubscribe?token='+decision.unsubscribe_token;
      const message=[localized.intro,localized.confirm+': '+confirmLink,localized.unsubscribe+': '+unsubscribeLink,sender.name,sender.mailingAddress,sender.email].join('\n\n');
      let accepted=false;
      try{
        const sent=await (deps.fetch??fetch)('https://api.resend.com/emails',{
          method:'POST',headers:{Authorization:'Bearer '+mailKey,'Content-Type':'application/json','Idempotency-Key':'maison-newsletter-'+hash},
          body:JSON.stringify({from,to:[email],subject:localized.subject,text:message}),signal:AbortSignal.timeout(10000),
        });
        accepted=sent.ok;
      }catch{/* Keep failure visible and allow a safe rate-limited retry. */}
      const receipt=await db.rpc('mark_maison_newsletter_delivery',{p_confirmation_hash:hash,p_success:accepted});
      if(!accepted||receipt.error||receipt.data!==true)return reply(503,{status:'error'});
      return reply(200,{status:'pending'});
    } catch {return reply(503,{status:'error'});}
  };
}
