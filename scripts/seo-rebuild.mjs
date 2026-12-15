import {catalogueRevision} from '../frontend/scripts/catalogue-revision.mjs';
import {readCatalogueSnapshot} from '../frontend/src/lib/public-catalogue-request.mjs';
import {productionOrigin} from '../frontend/src/lib/seo-policy.mjs';
import {seoFetch} from './seo-monitor.mjs';

export async function checkCatalogueBuild(previous,env,apply,request=seoFetch,now=Date.now()) {
  if (!env.SEO_PUBLIC_CATALOGUE_URL&&!env.SEO_PUBLIC_CATALOGUE_KEY&&!env.SEO_DEPLOY_HOOK_URL)return null;
  if (!env.SEO_PUBLIC_CATALOGUE_URL||!env.SEO_PUBLIC_CATALOGUE_KEY)throw Error('Configure both public catalogue values for the rebuild watcher');
  const hook=env.SEO_DEPLOY_HOOK_URL ? new URL(env.SEO_DEPLOY_HOOK_URL) : null;
  if (hook&&(hook.origin!=='https://api.cloudflare.com'||hook.search||hook.hash||hook.username||hook.password||
      !/^\/client\/v4\/workers\/builds\/deploy_hooks\/[a-f\d-]{36}$/i.test(hook.pathname)))throw Error('Invalid Cloudflare Workers Builds hook configuration');
  const get=await request(productionOrigin+'/seo-catalogue-revision.json');
  if (get.status===404)return {status:'awaiting-first-deployment'};
  if (get.status!==200)throw Error('Unable to read the deployed catalogue revision');
  const {revision,count}=await get.json();
  if (!/^[a-f0-9]{64}$/.test(revision)||!Number.isInteger(count))throw Error('Invalid deployed catalogue revision');
  const latest=await readCatalogueSnapshot(env.SEO_PUBLIC_CATALOGUE_URL,env.SEO_PUBLIC_CATALOGUE_KEY,request);
  const desired=catalogueRevision(latest);
  if (revision===desired)return {status:'current',revision:desired,count};
  let requestedAt=previous?.requestedAt;
  if (!apply||!hook)return {status:'rebuild-needed',revision:desired,count:latest.length,requestedAt};
  // Require a stable second observation. This also avoids rebuilding on a transient sync snapshot.
  if (previous?.revision!==desired)return {status:'confirm-difference-next-run',revision:desired,count:latest.length,requestedAt};
  const minutesSince=now-Date.parse(requestedAt||'');
  if (Number.isFinite(minutesSince)&&minutesSince<6*60*60000)return {...previous,status:'waiting-for-deployment'};
  let response;
  try { response=await request(hook.href,{method:'POST'}); } catch { throw Error('Cloudflare rebuild request failed'); }
  if (!response.ok||!(await response.json()).success)throw Error('Cloudflare rebuild request was not accepted');
  requestedAt=new Date(now).toISOString();
  return {status:'rebuild-requested',revision:desired,count:latest.length,requestedAt};
}
