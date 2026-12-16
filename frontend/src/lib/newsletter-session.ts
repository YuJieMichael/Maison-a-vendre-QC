export const newsletterDelay=60_000;
export const newsletterSessionKey='buyer-newsletter-time:v1';
export const newsletterSuppressionKey='buyer-newsletter-suppression:v1';
export function newsletterSuppressed(now=Date.now()){
 try{const value=JSON.parse(localStorage.getItem(newsletterSuppressionKey)||'null');return value?.subscribed===true||Number(value?.until)>now;}catch{return true;}
}
export function suppressNewsletter(subscribed=false,now=Date.now()){
 try{localStorage.setItem(newsletterSuppressionKey,JSON.stringify(subscribed?{subscribed:true}:{until:now+7*86400000}));}catch{}
}
export function readNewsletterTime(){try{const value=Number(sessionStorage.getItem(newsletterSessionKey)||0);return Number.isFinite(value)?Math.min(newsletterDelay,Math.max(0,value)):0;}catch{return null;}}
export function advanceNewsletterTime(elapsed:number,delta:number,visible:boolean){return Math.min(newsletterDelay,elapsed+(visible?Math.max(0,delta):0));}
export function saveNewsletterTime(elapsed:number){try{sessionStorage.setItem(newsletterSessionKey,String(elapsed));return true;}catch{return false;}}
