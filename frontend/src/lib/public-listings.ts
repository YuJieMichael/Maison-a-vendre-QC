import {publicListingCopy} from './public-property-copy';
import {useEffect,useState} from 'react';
import {isImportedPhotoPath,parseImportedProperty} from './imported-listings';
import {parsePublishedCopy} from './published-copy';
import {virtualTour} from './virtual-tour';
import {backendConfigured} from './backend-config';
import {compareNewest} from './catalogue-order';
import {parseProperty} from '../../../supabase/functions/_shared/listing-input';
import {listingFallback,type Listing} from '../listings-data';
import {readListingKeywords} from '../keyword-search';
import {versionedListingPhoto} from './card-photo';
export const publicListingsEnabled=backendConfigured&&import.meta.env.VITE_LISTING_PUBLICATION_ENABLED==='true';
// Public data only, in memory. Refresh before five-minute photo URLs expire.
const refreshMs=240000;
let snapshot:{items:Listing[];expires:number}|null=null;
let pending:Promise<Listing[]>|null=null;
let generation=0;
// The Supabase SDK (about 55 KB gzip) loads on first use instead of with the
// listings chunk, so the catalogue code arrives and renders sooner.
let clientModule:Promise<typeof import('./supabase')>|null=null;
const loadClient=()=>clientModule??=import('./supabase').catch(error=>{clientModule=null;throw error;});
async function requestPublishedListings(){
  // The published table grants the same read access to anonymous and signed-in visitors.
  const endpoint=new URL('/rest/v1/published_listings',import.meta.env.VITE_SUPABASE_URL.trim());
  endpoint.search=new URLSearchParams({
    select:'id,listing_number,property,photo_paths,video_path,published_at,search_keywords',
    order:'published_at.desc',
    limit:'1000',
  }).toString();
  const response=await fetch(endpoint,{
    headers:{apikey:import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY.trim()},
    credentials:'omit',
    redirect:'error',
    signal:AbortSignal.timeout(15000),
  });
  if(!response.ok)throw Error('The public catalogue could not be read');
  const rows=await response.json();
  if(!Array.isArray(rows))throw Error('Unexpected public catalogue response');
  return rows.sort(compareNewest);
}
export function invalidatePublicListings(){generation++;snapshot=null;pending=null;}
export function loadPublicListings():Promise<Listing[]>{
  if(snapshot&&snapshot.expires>Date.now())return Promise.resolve(snapshot.items);
  if(pending)return pending;
  if(!publicListingsEnabled)return Promise.resolve([]);
  const requestedGeneration=generation;
  pending=(async()=>{
    const rows=await requestPublishedListings();
    const privatePaths=[...new Set(rows.flatMap(row=>row.property?.confidential===true?[]:(row.photo_paths as string[]).filter(path=>!isImportedPhotoPath(path))))];
    const signedPhotos=new Map<string,string>();
    if(privatePaths.length){
      try {
        const {supabase:client}=await loadClient();
        const signed=await client?.storage.from('listing-photos').createSignedUrls(privatePaths,300);
        for(const photo of signed?.data||[]){
          if(!photo.error&&photo.path&&photo.signedUrl)signedPhotos.set(photo.path,photo.signedUrl);
        }
      } catch { /* Keep the published records and public photos usable during a storage outage. */ }
    }
    const values=await Promise.all(rows.map(async row=>{
      const imported=['centris','editorial'].includes(row.property?.source?.provider);
      const p=imported?parseImportedProperty(row.property):parseProperty(row.property);
      const reviewedCopy=imported?{}:parsePublishedCopy(row.property);
      const virtualTourUrl=row.property?.confidential===true?undefined:virtualTour(row.property?.virtualTourUrl)?.url;
      const photos=(p.confidential?[]:row.photo_paths as string[]).flatMap(path=>{
        // Staff may replace a submitted listing's photos with reviewed public assets.
        if(isImportedPhotoPath(path)){
          // A refreshed photo gets a new browser cache key while retaining its reviewed path and order.
          return [versionedListingPhoto(path)];
        }
        const signed=signedPhotos.get(path);
        return signed?[signed]:[];
      });
      let video:string|undefined;
      if(row.video_path&&!p.confidential){
        try {
          const {supabase:client}=await loadClient();
          const signed=await client?.storage.from('listing-videos').createSignedUrl(row.video_path,300);
          if(signed&&!signed.error)video=signed.data.signedUrl;
        } catch { /* A missing optional video must not hide the listing. */ }
      }
      const reference=/^\d+$/.test(String(row.listing_number))?String(row.listing_number):undefined;
      return publicListingCopy({...p,...reviewedCopy,virtualTourUrl,video,id:row.id,reference,keywords:readListingKeywords(row.search_keywords),district:p.title||p.district,neighbourhood:imported?(p as Listing).neighbourhood:p.district,aliases:`${p.title} ${p.district} ${p.city} ${reference||''}`,date:row.published_at.slice(0,10),image:photos[0]||listingFallback,photos,real:true} satisfies Listing);
    }));
    if(requestedGeneration===generation)snapshot={items:values,expires:Date.now()+refreshMs};return values;
  })().catch(error=>{if(requestedGeneration===generation)snapshot=null;throw error;}).finally(()=>{if(requestedGeneration===generation)pending=null;});
  return pending;
}
export function usePublicListings(){
  const fresh=snapshot&&snapshot.expires>Date.now()?snapshot:null;
  const [items,setItems]=useState<Listing[]>(fresh?.items||[]),[loading,setLoading]=useState(publicListingsEnabled&&!fresh),[error,setError]=useState(false);
  const [retries,setRetries]=useState(0);
  useEffect(()=>{
    let request=0;
    let active=true;
    async function load(){
      const current=++request;
      try{const values=await loadPublicListings();if(active&&current===request){setItems(values);setError(false);}}
      catch{if(active&&current===request){setItems([]);setError(true);}}
      finally{if(active&&current===request)setLoading(false);}
    }
    void load();const interval=setInterval(()=>void load(),refreshMs);
    return()=>{active=false;clearInterval(interval);};
  },[retries]);
  const retry=()=>{
    setError(false);
    setLoading(true);
    setRetries(value=>value+1);
  };
  return {items,loading,error,retry};
}
