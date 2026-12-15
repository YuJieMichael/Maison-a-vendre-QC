// Functional session state only: no identifier, URL, form data or analytics.
export const sellerPopupKey='seller-offer-session:v1';
export const sellerPopupDelay=10_000;
export type SellerPopupSession={elapsed:number;shown:boolean};
export function readSellerPopupSession():SellerPopupSession{
 try{const raw=sessionStorage.getItem(sellerPopupKey);if(!raw)return {elapsed:0,shown:false};const value=JSON.parse(raw);if(typeof value.shown!=='boolean'||!Number.isFinite(value.elapsed)||value.elapsed<0)throw Error();return {elapsed:Math.min(sellerPopupDelay,value.elapsed),shown:value.shown};}
 catch{return {elapsed:0,shown:true};} // Fail closed when persistence is unavailable.
}
export function saveSellerPopupSession(value:SellerPopupSession){try{sessionStorage.setItem(sellerPopupKey,JSON.stringify(value));return true;}catch{return false;}}
export function advanceSellerPopupClock(value:SellerPopupSession,delta:number,active:boolean){return {...value,elapsed:Math.min(sellerPopupDelay,value.elapsed+(active&&!value.shown?Math.max(0,delta):0))};}
