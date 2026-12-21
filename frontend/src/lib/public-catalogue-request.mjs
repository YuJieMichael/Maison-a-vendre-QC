const fields='id,listing_number,property,published_at,updated_at,photo_paths';

const propertyTypes=new Set(['house','condo','plex','land','hotel-motel','daycare','business','commercial']);
const transactionTypes=new Set(['sale','rent','sale-rent']);
const date=value=>typeof value==='string'&&Number.isFinite(Date.parse(value));
const nonempty=value=>typeof value==='string'&&value.trim().length>0;
function validCatalogueRow(row){
  const p=row?.property;
  return row&&typeof row==='object'&&typeof row.id==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(row.id)&&
    /^[1-9]\d{0,23}$/.test(String(row.listing_number))&&date(row.published_at)&&date(row.updated_at)&&
    Array.isArray(row.photo_paths)&&row.photo_paths.every(nonempty)&&
    p&&typeof p==='object'&&!Array.isArray(p)&&nonempty(p.title)&&nonempty(p.city)&&propertyTypes.has(p.type)&&
    (p.transaction==null||transactionTypes.has(p.transaction))&&typeof p.price==='number'&&Number.isFinite(p.price)&&p.price>=0;
}

export function requireProductionCatalogue(env,rows){
  if(env.WORKERS_CI==='1'&&env.WORKERS_CI_BRANCH==='main'&&env.VITE_LISTING_PUBLICATION_ENABLED!=='true'){
    throw Error('Production requires the enabled authoritative catalogue configuration');
  }
  if(env.VITE_LISTING_PUBLICATION_ENABLED==='true'&&!rows.length){
    throw Error('The enabled public catalogue is empty; refusing to replace the deployed catalogue');
  }
}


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
  const rows=[],ids=new Set(),references=new Set();
  let expectedCount=null;
  // Keyset pagination is stable when unrelated listings are added or removed during a scan.
  let after='';
  for(let page=0;page<100;page++){
    const query=new URLSearchParams({select:fields,order:'id',limit:'500'});
    if (after)query.set('id','gt.'+after);
    const [url,options]=catalogueRequest(origin,key,query.toString());
    const response=await request(url,{...options,headers:{...options.headers,Prefer:'count=exact'},redirect:'error',signal:AbortSignal.timeout(15000)});
    if(!response.ok)throw Error('The public catalogue snapshot could not be read');
    const batch=await response.json();
    if(!Array.isArray(batch))throw Error('Unexpected public catalogue snapshot');
    if(page===0){const count=/\/(\d+)$/.exec(response.headers.get('content-range')??'');if(count)expectedCount=Number(count[1]);}
    for(const row of batch){
      if(!validCatalogueRow(row)||ids.has(row.id)||references.has(String(row.listing_number))||(after&&row.id<=after))throw Error('Malformed, duplicate or inconsistent public catalogue snapshot');
      ids.add(row.id);references.add(String(row.listing_number));rows.push(row);
    }
    if(batch.length<500){
      if(expectedCount!==null&&expectedCount!==rows.length)throw Error('Public catalogue changed or was truncated during snapshot');
      return rows;
    }
    const next=batch.at(-1)?.id;
    if (!next||next===after)throw Error('Public catalogue snapshot pagination stopped progressing');
    after=next;
  }
  throw Error('Public catalogue snapshot exceeded its request budget');
}
