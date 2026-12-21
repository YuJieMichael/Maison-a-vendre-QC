import assert from 'node:assert/strict';
import {test} from 'node:test';
import {monitor,retry} from './seo-monitor.mjs';
import {canonicalProductionUrl,indexNow,searchConsole,sitemapUrl} from './seo-search-services.mjs';
import {checkCatalogueBuild} from './seo-rebuild.mjs';
import {catalogueRevision} from '../frontend/scripts/catalogue-revision.mjs';
import {publishedReferenceExists,readCatalogueSnapshot,requireProductionCatalogue} from '../frontend/src/lib/public-catalogue-request.mjs';

const catalogueFixture={id:'00000000-0000-4000-8000-000000000007',listing_number:7,published_at:'2026-12-15T00:00:00Z',updated_at:'2026-12-16T00:00:00Z',photo_paths:[],property:{title:'Fixture',city:'Québec',type:'house',price:1000}};
const origin='https://maisonavendreqc.ca';
const home=origin+'/fr/';
const listing=origin+'/fr/proprietes/100013/';
const epoch=Date.parse('2026-12-15T08:00:00Z');
const json=(body,status=200)=>new Response(JSON.stringify(body),{status});
const env={GSC_SITE:'sc-domain:maisonavendreqc.ca',GOOGLE_OAUTH_CLIENT_ID:'id',GOOGLE_OAUTH_CLIENT_SECRET:'secret',
  GOOGLE_OAUTH_REFRESH_TOKEN:'refresh',INDEXNOW_KEY:'abababab12341234',SEO_INSPECTION_BUDGET:'2'};
const html=(url,title)=>new Response(`<!doctype html><html lang="fr"><head><title>${title}</title><meta name="description" content="Résumé descriptif"><link rel="canonical" href="${url}"></head><body><main><h1>${title}</h1></main></body></html>`);

function mockSite(){
  const pages=new Map([[home,'Accueil']]);
  const unlisted=new Map();
  const calls=[];
  const controls={indexNowStatus:202,missingStatus:404,inspectStatus:200,verifyStatus:200};
  async function fetch(url,{method='GET',body}={}){
    url=String(url);
    calls.push({url,method,body});
    if (url===sitemapUrl)return new Response(`<sitemapindex><sitemap><loc>${origin}/sitemap.xml</loc></sitemap></sitemapindex>`);
    if (url===origin+'/sitemap.xml')return new Response('<urlset>'+[...pages].map(([page])=>`<url><loc>${page}</loc></url>`).join('')+'</urlset>');
    if (url===origin+'/'+env.INDEXNOW_KEY+'.txt')return new Response(env.INDEXNOW_KEY);
    if (pages.has(url))return html(url,pages.get(url));
    if (unlisted.has(url))return (await unlisted.get(url)()).clone();
    if (url.startsWith(origin))return new Response(null,{status:controls.missingStatus});
    if (url.includes('oauth2.googleapis.com'))return json({access_token:'test'});
    if (url.endsWith('/urlInspection/index:inspect'))return json(
      {inspectionResult:{indexStatusResult:{verdict:'PASS',googleCanonical:JSON.parse(body).inspectionUrl}}},
      controls.inspectStatus);
    if (url.includes('/searchAnalytics/'))return json({rows:[{keys:[home],clicks:2,impressions:10,ctr:0.2,position:5}]});
    if (url.includes('/sitemaps/'))return method==='PUT'?new Response(null,{status:204}):json({isPending:false});
    if (url.includes('/sites/'))return json({permissionLevel:'siteOwner'},controls.verifyStatus);
    if (url==='https://api.indexnow.org/indexnow')return json({},controls.indexNowStatus);
    throw Error('Unexpected endpoint');
  }
  return {pages,unlisted,calls,controls,fetch};
}

test('dry run crawls only production, and apply deduplicates baseline, updates and confirmed removals',async()=>{
  const {pages,calls,fetch}=mockSite();
  const dry=await monitor(null,{request:fetch,env,now:epoch});
  assert(calls.every(call=>call.url.startsWith(origin)));
  assert.equal(dry.reports.health.unknownIndexing,1);
  let first=await monitor(null,{request:fetch,env,apply:true,now:epoch});
  assert.equal(first.queue[home].indexNow.status,'excluded');
  assert.equal(first.queue[home].google.result.googleCanonical,home);
  assert.equal(first.reports.analytics[0].clicks,2);
  assert.equal(calls.filter(call=>call.method==='PUT').length,1);
  pages.set(listing,'Première annonce');
  first=await monitor(first,{request:fetch,env,apply:true,now:epoch+1000});
  assert.equal(first.queue[listing].indexNow.status,'accepted_pending_key_validation');
  assert.equal(first.queue[listing].event,'published');
  first=await monitor(first,{request:fetch,env,apply:true,now:epoch+2000});
  assert.equal(calls.filter(call=>call.url.includes('api.indexnow.org')).length,1);
  pages.set(listing,'Prix révisé');
  first=await monitor(first,{request:fetch,env,apply:true,now:epoch+3000});
  assert.equal(first.queue[listing].event,'updated');
  pages.delete(listing);
  first=await monitor(first,{request:fetch,env,apply:true,now:epoch+4000});
  assert.equal(first.queue[listing].event,'removed');
  assert(!first.pages[listing]);
  assert.equal(calls.filter(call=>call.url.includes('api.indexnow.org')).length,3);
  assert(!calls.some(call=>call.url.includes('indexing.googleapis.com')));
});

test('API retries respect Retry-After and become dead letters after bounded attempts',async()=>{
  const {pages,controls,fetch}=mockSite();
  let state=await monitor(null,{request:fetch,env,apply:true,now:epoch});
  pages.set(listing,'New property');
  controls.indexNowStatus=429;
  state=await monitor(state,{request:fetch,env,apply:true,now:epoch+1000});
  assert.equal(state.queue[listing].indexNow.attempts,1);
  const task={};
  retry(task,{status:429,retryAfter:'7200'},epoch);
  assert.equal(task.nextAt,epoch+7200000);
  for(let count=0;count<4;count++)retry(task,{status:503},epoch);
  assert.equal(task.status,'dead_letter');
  controls.missingStatus=503;
  pages.delete(listing);
  state=await monitor(state,{request:fetch,env,apply:true,now:epoch+2000});
  assert.notEqual(state.queue[listing].event,'removed');
  assert(state.reports.health.problems.some(problem=>problem.url===listing));
});

test('Google quota survives independent runs and a provider outage leaves IndexNow active',async()=>{
  const {pages,calls,controls,fetch}=mockSite();
  const options={request:fetch,env:{...env,SEO_INSPECTION_BUDGET:'1'},apply:true};
  let state=await monitor(null,{...options,now:epoch});
  assert.equal(state.inspectionBudget.used,1);
  pages.set(listing,'New property');
  state=await monitor(state,{...options,now:epoch+1000});
  assert.equal(calls.filter(call=>call.url.endsWith('/index:inspect')).length,1);
  assert.equal(state.queue[listing].google.status,'pending');
  assert.equal(state.queue[listing].indexNow.status,'accepted_pending_key_validation');
  controls.verifyStatus=503;
  pages.set(listing,'Updated property');
  state=await monitor(state,{...options,now:epoch+2000});
  assert.deepEqual(state.reports.health.providerFailures,[{provider:'search-console',status:503}]);
  assert.equal(calls.filter(call=>call.url==='https://api.indexnow.org/indexnow').length,2);
  controls.verifyStatus=200;
  state=await monitor(state,{...options,now:epoch+86400000});
  assert.equal(calls.filter(call=>call.url.endsWith('/index:inspect')).length,2);
  assert.equal(state.queue[listing].google.status,'inspected');
});

test('commercial destinations discovered through the sitemap inherit update and removal checks',async()=>{
  const {pages,calls,fetch}=mockSite();
  const commercial=origin+'/fr/commercial/restaurants-a-vendre/';
  let state=await monitor(null,{request:fetch,env,apply:true,now:epoch});
  pages.set(commercial,'Restaurants à vendre');
  state=await monitor(state,{request:fetch,env,apply:true,now:epoch+1000});
  assert.equal(state.queue[commercial].event,'published');
  assert.equal(state.queue[commercial].pageType,'landing');
  assert.equal(state.queue[commercial].indexNow.status,'accepted_pending_key_validation');
  pages.set(commercial,'Restaurants à vendre au Québec');
  state=await monitor(state,{request:fetch,env,apply:true,now:epoch+2000});
  assert.equal(state.queue[commercial].event,'updated');
  pages.delete(commercial);
  state=await monitor(state,{request:fetch,env,apply:true,now:epoch+3000});
  assert.equal(state.queue[commercial].event,'removed');
  const records=calls.filter(call=>call.url==='https://api.indexnow.org/indexnow');
  assert.equal(records.length,3);
  assert(records.every(record=>JSON.parse(record.body).urlList.includes(commercial)));
});

test('a commercial inventory exclusion is inspection-only after it leaves the sitemap',async()=>{
  const {pages,unlisted,calls,fetch}=mockSite();
  const commercial=origin+'/fr/commercial/restaurants-a-vendre/';
  pages.set(commercial,'Restaurants à vendre');
  const options={request:fetch,env,apply:true};
  let state=await monitor(null,{...options,now:epoch});
  pages.delete(commercial);
  const noindex=async marker=>new Response((await html(commercial,'Restaurants à vendre').text())
    .replace('</head>',`<meta name="robots" content="noindex,follow">${marker}</head>`));
  unlisted.set(commercial,()=>noindex(''));
  state=await monitor(state,{...options,now:epoch+1000});
  assert(state.pages[commercial]);
  assert.equal(state.reports.health.problems.length,1);
  unlisted.set(commercial,()=>noindex('<meta name="commercial-index-status" content="inventory-below-threshold">'));
  state=await monitor(state,{...options,now:epoch+2000});
  assert.equal(state.queue[commercial].event,'excluded');
  assert.equal(state.queue[commercial].indexNow.status,'excluded');
  assert.equal(state.reports.health.problems.length,0);
  assert(!calls.some(call=>call.url==='https://api.indexnow.org/indexnow'));
});

test('search and catalogue credentials constrain requests to intended services and URL sets',async()=>{
  for(const url of ['https://preview.workers.dev/fr/','https://maisonavendreqc.ca.evil.test/fr/',listing+'?q=test',listing+'#test']) {
    assert.throws(()=>canonicalProductionUrl(url));
  }
  assert.throws(()=>searchConsole({...env,GSC_SITE:'sc-domain:another-site.ca'},()=>{}));
  await assert.rejects(indexNow(env.INDEXNOW_KEY,()=>{throw Error('must never send');}).notify(['https://unrelated.test/fr/']),/production page URL/);
  assert(await publishedReferenceExists('https://test.supabase.co','sb_publishable_example','100013',async url=>{
    assert.equal(url.searchParams.get('select'),'listing_number');
    assert.equal(url.searchParams.get('listing_number'),'eq.100013');
    return json([{listing_number:100013}]);
  }));
  await assert.rejects(publishedReferenceExists('https://test.supabase.co','sb_secret_example','100013'),/public HTTPS/);
});

test('rebuild hook requires an authorized apply, stable diff, and cooldown',async()=>{
  const settings={SEO_PUBLIC_CATALOGUE_URL:'https://test.supabase.co',SEO_PUBLIC_CATALOGUE_KEY:'sb_publishable_example',
    SEO_DEPLOY_HOOK_URL:'https://api.cloudflare.com/client/v4/workers/builds/deploy_hooks/00000000-0000-4000-8000-000000000000'};
  let posts=0;
  const request=async (url,options)=>{
    if(String(url).endsWith('/seo-catalogue-revision.json'))return json({revision:catalogueRevision([]),count:0});
    if(String(url).startsWith(settings.SEO_PUBLIC_CATALOGUE_URL))return json([catalogueFixture]);
    if(String(url)===settings.SEO_DEPLOY_HOOK_URL&&options.method==='POST'){posts++;return json({success:true});}
    throw Error('Unexpected endpoint');
  };
  assert.equal((await checkCatalogueBuild(null,settings,false,request,epoch)).status,'rebuild-needed');
  const pending=await checkCatalogueBuild(null,settings,true,request,epoch);
  assert.equal(pending.status,'confirm-difference-next-run');
  const triggered=await checkCatalogueBuild(pending,settings,true,request,epoch+1000);
  assert.equal(triggered.status,'rebuild-requested');
  assert.equal((await checkCatalogueBuild(triggered,settings,true,request,epoch+2000)).status,'waiting-for-deployment');
  assert.equal(posts,1);
});

test('catalogue snapshot rejects malformed, duplicate and truncated rows before production generation',async()=>{
 const url='https://test.supabase.co',key='sb_publishable_example';
 assert.deepEqual(await readCatalogueSnapshot(url,key,async()=>new Response(JSON.stringify([catalogueFixture]),{headers:{'Content-Range':'0-0/1'}})),[catalogueFixture]);
 for(const rows of [[{...catalogueFixture,property:{price:1000}}],[catalogueFixture,catalogueFixture],[{...catalogueFixture,updated_at:'unknown'}]]){
   await assert.rejects(readCatalogueSnapshot(url,key,async()=>json(rows)),/Malformed, duplicate/);
 }
 await assert.rejects(readCatalogueSnapshot(url,key,async()=>new Response(JSON.stringify([catalogueFixture]),{headers:{'Content-Range':'0-0/2'}})),/truncated/);
 assert.throws(()=>requireProductionCatalogue({WORKERS_CI:'1',WORKERS_CI_BRANCH:'main'},[]),/Production requires/);
 assert.throws(()=>requireProductionCatalogue({VITE_LISTING_PUBLICATION_ENABLED:'true'},[]),/empty/);
 assert.doesNotThrow(()=>requireProductionCatalogue({},[]));
 assert.doesNotThrow(()=>requireProductionCatalogue({VITE_LISTING_PUBLICATION_ENABLED:'true'},[catalogueFixture]));
});
