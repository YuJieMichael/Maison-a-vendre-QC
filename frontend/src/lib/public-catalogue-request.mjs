const fields='id,listing_number,property,published_at,photo_paths';

export function catalogueRequest(origin,key,path) {
  const endpoint=new URL(origin);
  const isPublicKey=typeof key==='string'&&(key.startsWith('sb_publishable_')||(()=>{
    try { return JSON.parse(atob(key.split('.')[1].replaceAll('-','+').replaceAll('_','/'))).role==='anon'; }
    catch { return false; }
  })());
  if (endpoint.protocol!=='https:'||endpoint.pathname!=='/'||endpoint.search||endpoint.hash||
      endpoint.username||endpoint.password||!isPublicKey)throw Error('A public HTTPS catalogue configuration is required');
  return [new URL('/rest/v1/published_listings?'+path,endpoint),{headers:{apikey:key}}];
}

export async function publishedReferenceExists(origin,key,reference,request=fetch) {
  if (!/^\d{1,24}$/.test(reference))return false;
  const [url,options]=catalogueRequest(origin,key,'select=listing_number&listing_number=eq.'+reference+'&limit=1');
  const response=await request(url,{...options,redirect:'error',signal:AbortSignal.timeout(4000)});
  if(!response.ok)throw Error('The public catalogue could not be verified');
  const rows=await response.json();
  if (!Array.isArray(rows))throw Error('Unexpected public catalogue response');
  return rows.some(row=>String(row.listing_number)===reference);
}

export async function readCatalogueSnapshot(origin,key,request=fetch) {
  const rows=[];
  // Keyset pagination is stable when unrelated listings are added or removed during a scan.
  let after='';
  for(let page=0;page<100;page++){
    const query=new URLSearchParams({select:fields,order:'id',limit:'500'});
    if (after)query.set('id','gt.'+after);
    const [url,options]=catalogueRequest(origin,key,query.toString());
    const response=await request(url,{...options,redirect:'error',signal:AbortSignal.timeout(15000)});
    if(!response.ok)throw Error('The public catalogue snapshot could not be read');
    const batch=await response.json();
    if(!Array.isArray(batch))throw Error('Unexpected public catalogue snapshot');
    rows.push(...batch);
    if(batch.length<500)return rows;
    const next=batch.at(-1)?.id;
    if (!next||next===after)throw Error('Public catalogue snapshot pagination stopped progressing');
    after=next;
  }
  throw Error('Public catalogue snapshot exceeded its request budget');
}
