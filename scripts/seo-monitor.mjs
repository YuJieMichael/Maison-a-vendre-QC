import { createHash } from 'node:crypto';
import { JSDOM } from 'jsdom';
import { productionOrigin } from '../frontend/src/lib/seo-policy.mjs';
import {canonicalProductionUrl,indexNow,parseRetryAfter,searchConsole,sitemapUrl} from './seo-search-services.mjs';

const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const day = 86400000;
const crawlHeaders = {'accept-encoding':'identity'};
export const seoFetch = (url,options={}) => fetch(url,{...options,
  headers:{...crawlHeaders,...options.headers},redirect:'manual',signal:AbortSignal.timeout(15000)});

async function xmlMap(url,request) {
  const response=await request(url);
  if (response.status!==200)throw Error('Sitemap returned HTTP '+response.status+' at '+url);
  return new JSDOM(await response.text(),{contentType:'text/xml'});
}

export async function sitemapEntries(request) {
  const first=await request(sitemapUrl);
  const xml = first.status===200
    ? new JSDOM(await first.text(),{contentType:'text/xml'})
    : first.status===404
      ? await xmlMap(productionOrigin+'/sitemap.xml',request)
      : null;
  if (!xml)throw Error('Sitemap index returned HTTP '+first.status);
  const entries=new Map();
  function readMap(document) {
    if (document.documentElement.localName!=='urlset')throw Error('Invalid sitemap document');
    for (const row of document.querySelectorAll('urlset > url')) {
      const url=canonicalProductionUrl(row.querySelector('loc')?.textContent.trim());
      if (entries.has(url))throw Error('Duplicate sitemap entry at '+url);
      entries.set(url,{url,lastmod:row.querySelector('lastmod')?.textContent.trim()||null});
    }
  }
  try {
    const document=xml.window.document;
    if (first.status===200) {
      const children=[...document.querySelectorAll('sitemapindex > sitemap > loc')].map(node=>node.textContent.trim());
      if (!children.length||children.length>100||new Set(children).size!==children.length)throw Error('Invalid sitemap index');
      for (const value of children) {
        const child=new URL(value);
        if (child.origin!==productionOrigin||!/^\/[a-z0-9-]+\.xml$/.test(child.pathname)||child.search||child.hash||
            child.username||child.password||child.href===sitemapUrl)throw Error('Unexpected child sitemap');
        const childMap=await xmlMap(child.href,request);
        try { readMap(childMap.window.document); } finally { childMap.window.close(); }
      }
    } else {
      readMap(document);
    }
  } finally { xml.window.close(); }
  if (!entries.size)throw Error('Empty production sitemap');
  return {entries,activeIndex:first.status===200};
}

function pageIdentity(url) {
  const pathname=new URL(url).pathname;
  const article=pathname.startsWith('/ressources/');
  const parts=pathname.split('/');
  return {
    language:parts[article?3:1],
    pageType:article?'article':/\/proprietes\/\d+\/$/.test(pathname)?'property':pathname.includes('/ville/')?'city':
      pathname.endsWith('/faq/')?'faq':/\/(?:resources|ressources)\/$/.test(pathname)?'resources':
        pathname.includes('/proprietes/')?'catalogue':/^\/(?:en|fr|zh)\/$/.test(pathname)?'home':'landing',
  };
}

async function inspectPublicPage(url,request) {
  const response=await request(url);
  if (response.status!==200)return {status:response.status,location:response.headers.get('location')};
  const html=await response.text();
  if (!/^\s*(?:<!doctype html\b|<html\b)/i.test(html))throw Error('Unusable HTML response');
  const page=new JSDOM(html,{url});
  try {
    const doc=page.window.document;
    const canonical=doc.querySelector('link[rel="canonical"]')?.href;
    const robots=[doc.querySelector('meta[name=robots]')?.content,response.headers.get('x-robots-tag')].join(' ');
    const title=doc.title.trim();
    const description=doc.querySelector('meta[name=description]')?.content.trim();
    const heading=doc.querySelector('main h1')?.textContent.trim();
    const eligible=canonical===url && !/\b(noindex|none)\b/i.test(robots) && !!(title&&description&&heading);
    const commercialStatus=doc.querySelector('meta[name=commercial-index-status]')?.content;
    const intentionallyExcluded=canonical===url&&/\/commercial\//.test(new URL(url).pathname)&&
      /\bnoindex\b/i.test(robots)&&['inventory-below-threshold','editorial-review'].includes(commercialStatus);
    const identity=pageIdentity(url);
    const factualDetails=[title,description,heading];
    if (identity.pageType==='article'||identity.pageType==='landing') {
      const article=doc.querySelector('article')||doc.querySelector('main');
      factualDetails.push([...article.querySelectorAll('h2,p,li,dt,dd')].map(el=>el.textContent.trim()).join(' ').replace(/\s+/g,' '));
    } else if (identity.pageType==='property') {
      factualDetails.push(...[...doc.querySelectorAll('.static-property-content .listing-overview, .static-property-content .property-details-body, .static-property-price')]
        .map(el=>el.textContent.trim().replace(/\s+/g,' ')));
    }
    return {status:200,canonical,eligible,intentionallyExcluded,hash:hash(factualDetails),...identity};
  } finally { page.window.close(); }
}

export function retry(task,error,now) {
  task.attempts=(task.attempts||0)+1;
  task.error=error.status?'HTTP '+error.status:'Request or verification failed';
  task.nextAt=Math.max(now+Math.min(day*7,3600000*2**(task.attempts-1)),parseRetryAfter(error.retryAfter,now)||0);
  if(task.attempts>=5)task.status='dead_letter';
}

const withdrawn = event => event==='removed'||event==='excluded';
function schedule(queue,url,observed,event,now,sendIndexNow) {
  const identity=pageIdentity(url);
  queue[url]={
    url,canonical:observed.canonical||url,...identity,event,changedAt:new Date(now).toISOString(),
    lastmod:observed.lastmod,sitemap:withdrawn(event)?'removed':'listed',priority:identity.pageType==='property'||identity.pageType==='landing'?1:2,
    google:{status:'pending',attempts:0,nextAt:now},
    indexNow:{status:sendIndexNow?'pending':'excluded',attempts:0,nextAt:now},
  };
}

export async function monitor(previous,{env={},apply=false,request=seoFetch,now=Date.now(),checkpoint=async()=>{}}={}) {
  const state=structuredClone(previous??{pages:{},queue:{},reports:{}});
  const quota=Number(env.SEO_INSPECTION_BUDGET??20);
  const crawlLimit=Number(env.SEO_CRAWL_BUDGET??500);
  if (!Number.isSafeInteger(quota)||quota<0||quota>200 || !Number.isSafeInteger(crawlLimit)||crawlLimit<1||crawlLimit>5000)throw Error('Invalid monitor quota');
  const {entries,activeIndex}=await sitemapEntries(request);
  state.baseline??=state.observedAt?{}:Object.fromEntries([...entries.keys()].map(url=>[url,true]));
  const problems=[];
  const providerFailures=[];
  state.failedPages??={};
  const confirmedRemovals=new Set();
  const confirmedMissing=new Set();
  state.lastChecked??={};
  const byRecency=(a,b)=>(state.lastChecked[a]||0)-(state.lastChecked[b]||0);
  const pendingRemovals=Object.values(state.queue).filter(entry=>withdrawn(entry.event)&&
    (entry.indexNow.status==='pending'||entry.google.status==='pending')).map(entry=>entry.url);
  const missing=[...new Set([...Object.keys(state.pages),...pendingRemovals])].filter(url=>!entries.has(url)).sort(byRecency);
  const listed=[...entries.keys()].sort((a,b)=>Number(!state.pages[b])-Number(!state.pages[a]) || byRecency(a,b));
  const toCheck=[...missing,...listed].slice(0,crawlLimit);
  let count=0;
  // Complete a bounded crawl first. A bad response never turns into a removal notification.
  for (let offset=0;offset<toCheck.length;offset+=5) {
    const batch=await Promise.all(toCheck.slice(offset,offset+5).map(async url=>{
      try { return [url,await inspectPublicPage(url,request)]; }
      catch { return [url,{status:null}]; }
    }));
    for (const [url,page] of batch) {
      state.lastChecked[url]=now;
      count++;
      const prior=state.pages[url];
      if (!entries.has(url)) {
        if (page.status===404||page.status===410||page.intentionallyExcluded) {
          confirmedRemovals.add(url);
          if(page.status===404||page.status===410)confirmedMissing.add(url);
          if(prior) {
            schedule(state.queue,url,prior,page.intentionallyExcluded?'excluded':'removed',now,!page.intentionallyExcluded);
            delete state.pages[url];
          }
        } else problems.push({url,status:page.status,issue:'Missing from sitemap but removal is unconfirmed'});
        continue;
      }
      if (!page.eligible) {
        state.failedPages[url]=state.lastChecked[url];
        problems.push({url,status:page.status,issue:'Sitemap URL is not a verified eligible canonical'});
        continue;
      }
      delete state.failedPages[url];
      const observed={...page,lastmod:entries.get(url).lastmod};
      if (!prior) schedule(state.queue,url,observed,'published',now,!state.baseline[url]);
      else if(prior.hash!==observed.hash) schedule(state.queue,url,observed,'updated',now,true);
      state.pages[url]=observed;
      delete state.baseline[url];
    }
  }
  state.observedAt=new Date(now).toISOString();
  const signature=hash([...entries.values()].sort((a,b)=>a.url.localeCompare(b.url)));
  if(apply)await checkpoint(state);
  const google=apply?searchConsole(env,request):null;
  const push=apply?indexNow(env.INDEXNOW_KEY,request):null;
  const due=Object.values(state.queue).sort((a,b)=>a.priority-b.priority||a.changedAt.localeCompare(b.changedAt));
  const ready=job=>job.status==='pending'&&job.nextAt<=now;
  const stillValid=entry=>withdrawn(entry.event)?confirmedRemovals.has(entry.url):
    (entries.has(entry.url)&&!state.failedPages[entry.url]);
  if (google) try {
    const permission=await google.verify();
    const shouldSubmit=activeIndex && !problems.length &&
      [...entries].every(([url,entry])=>!state.failedPages[url]&&state.pages[url]?.lastmod===entry.lastmod) &&
      state.reports.sitemapSignature!==signature;
    if (shouldSubmit && permission!=='siteRestrictedUser') {
      await google.submitSitemap();
      state.reports.sitemapSignature=signature;
      state.reports.sitemapSubmittedAt=state.observedAt;
      await checkpoint(state);
    }
    if(activeIndex&&state.reports.sitemapSignature)state.reports.sitemap=await google.sitemapStatus();
    const needsInspection=entry=>ready(entry.google)||!withdrawn(entry.event)&&entry.google.status==='inspected'&&
      now-Date.parse(entry.google.observedAt)>=(entry.google.result.verdict==='PASS'?28:14)*day;
    const quotaDay=new Date(now).toISOString().slice(0,10);
    if(state.inspectionBudget?.date!==quotaDay){
      state.inspectionBudget={date:quotaDay,used:0,pauseUntil:state.inspectionBudget?.pauseUntil??0};
    }
    const remainingQuota=state.inspectionBudget.pauseUntil>now?0:Math.max(0,quota-state.inspectionBudget.used);
    for (const entry of due.filter(entry=>needsInspection(entry)&&stillValid(entry))
      .sort((a,b)=>Number(!ready(a.google))-Number(!ready(b.google))).slice(0,remainingQuota)) {
      state.inspectionBudget.used++;
      await checkpoint(state);
      try {
        const result=await google.inspect(entry.url);
        entry.google={status:'inspected',attempts:0,observedAt:state.observedAt,result};
      } catch(error) {
        entry.google.status='pending';
        retry(entry.google,error,now);
        if (error.status===429||error.status===401||error.status===403) {
          state.inspectionBudget.pauseUntil=entry.google.nextAt;
          providerFailures.push({provider:'search-console-inspection',status:error.status});
          await checkpoint(state);
          break;
        }
      }
      await checkpoint(state);
    }
    if (!state.reports.analyticsObservedAt||now-Date.parse(state.reports.analyticsObservedAt)>=7*day) {
      const date=offset=>new Date(now-offset*day).toISOString().slice(0,10);
      state.reports.analytics=await google.analytics(date(30),date(3));
      state.reports.analyticsObservedAt=state.observedAt;
    }
  } catch(error) {
    providerFailures.push({provider:'search-console',status:error.status||null});
  }
  const batch=due.filter(entry=>ready(entry.indexNow)&&
    (entry.event==='removed'?confirmedMissing.has(entry.url):stillValid(entry))).slice(0,100);
  if (push && batch.length) {
    try {
      await push.verify();
      const result=await push.notify(batch.map(entry=>entry.url));
      for (const entry of batch) {
        entry.indexNow={...entry.indexNow,status:result,observedAt:state.observedAt};
      }
    } catch(error) {
      for (const entry of batch)retry(entry.indexNow,error,now);
      providerFailures.push({provider:'indexnow',status:error.status||null});
    }
    await checkpoint(state);
  }
  const byStatus=(service,status)=>due.filter(entry=>entry[service].status===status).length;
  const inspected=due.filter(entry=>!withdrawn(entry.event)&&entry.google.status==='inspected'&&entries.has(entry.url));
  const indexed=inspected.filter(entry=>entry.google.result.verdict==='PASS').length;
  const canonicalConflicts=inspected.filter(entry=>entry.google.result.googleCanonical&&entry.google.result.googleCanonical!==entry.url)
    .map(entry=>({url:entry.url,googleCanonical:entry.google.result.googleCanonical}));
  state.reports.health={at:state.observedAt,mode:apply?'apply':'dry-run',sitemapUrls:entries.size,pagesChecked:count,
    verifiedEligible:Object.keys(state.pages).filter(url=>entries.has(url)).length,indexedInInspection:indexed,
    inspectedEligible:inspected.length,indexingRatio:inspected.length?indexed/inspected.length:null,
    unknownIndexing:entries.size-inspected.length,canonicalConflicts,problems,providerFailures,
    googlePending:byStatus('google','pending'),indexNowPending:byStatus('indexNow','pending'),
    googleDeadLetters:byStatus('google','dead_letter'),indexNowDeadLetters:byStatus('indexNow','dead_letter')};
  return state;
}
