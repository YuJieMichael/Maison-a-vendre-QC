import {isCommercialEnquiryType} from '../commercial-routes';
import {viewingPlacements} from '../property-actions';

/** A public campaign intent may preselect the property type, never submit a form. */
export function readEnquiryPreset(hash:string){
  if(!hash.startsWith('#acheter?'))return '';
  const params=new URLSearchParams(hash.slice(hash.indexOf('?')+1));
  if(params.has('listing')||params.getAll('propertyType').length!==1||params.getAll('intent').length!==1)return '';
  const propertyType=params.get('propertyType')||'', intent=params.get('intent');
  if(intent==='hotel-acquisition'&&propertyType==='hotel-motel')return propertyType;
  return intent==='commercial-acquisition'&&isCommercialEnquiryType(propertyType)?propertyType:'';
}

export function ndaRequestsEnabled():boolean{
 return import.meta.env.VITE_NDA_REQUESTS_ENABLED==='true';
}

/** Recognize old application links even when new requests are paused. */
export function readConfidentialRequest(hash:string):boolean{
 return hasListingIntent(hash,'nda');
}

export function readViewingRequest(hash:string):boolean{
 return hasListingIntent(hash,'viewing');
}

export function readViewingPlacement(hash:string){
 const placement=new URLSearchParams(hash.split('?')[1]||'').get('placement');
 return viewingPlacements.find(value=>value===placement);
}

export function readDocumentRequest(hash:string):boolean{
  return hasListingIntent(hash,'documents');
}

function hasListingIntent(hash:string,intent:'nda'|'viewing'|'documents'):boolean{
 if(!hash.startsWith('#acheter?'))return false;
 const params=new URLSearchParams(hash.slice(hash.indexOf('?')+1));
 return params.getAll('listing').length===1&&params.getAll('intent').length===1&&params.get('intent')===intent
  &&/^(?:[0-9]{1,18}|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i.test(params.get('listing')||'');
}
