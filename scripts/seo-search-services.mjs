import {productionOrigin} from '../frontend/src/lib/seo-policy.mjs';

const consoleBase = 'https://www.googleapis.com/webmasters/v3';
const inspectEndpoint = 'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect';
export const sitemapUrl = productionOrigin+'/sitemap-index.xml';
const oauthEndpoint = 'https://oauth2.googleapis.com/token';

export function canonicalProductionUrl(value) {
  const url = new URL(value);
  if (url.origin!==productionOrigin || url.username || url.password || url.hash || url.search ||
      !url.pathname.endsWith('/') || !/^\/(?:en|fr|zh|ressources)\//.test(url.pathname)) {
    throw Error('Expected a clean production page URL');
  }
  return url.href;
}

export function parseRetryAfter(value, now) {
  if (!value) return null;
  const retry = /^\d+$/.test(value) ? now+Number(value)*1000 : Date.parse(value);
  return Number.isFinite(retry) ? Math.max(retry, now) : null;
}

async function checked(request, accepted = [200]) {
  const response = await request;
  if (!accepted.includes(response.status)) {
    const error = new Error('Search service returned HTTP '+response.status);
    error.status=response.status;
    error.retryAfter=response.headers.get('retry-after');
    throw error;
  }
  return response;
}

export function searchConsole(env, request) {
  const site=env.GSC_SITE;
  if (!site && !env.GOOGLE_OAUTH_REFRESH_TOKEN && !env.GOOGLE_OAUTH_CLIENT_ID && !env.GOOGLE_OAUTH_CLIENT_SECRET)return null;
  if (!['sc-domain:maisonavendreqc.ca',productionOrigin+'/'].includes(site) ||
      !env.GOOGLE_OAUTH_REFRESH_TOKEN || !env.GOOGLE_OAUTH_CLIENT_ID || !env.GOOGLE_OAUTH_CLIENT_SECRET) {
    throw Error('Configure all Search Console credentials for the exact production property');
  }
  let tokenPromise;
  function token() {
    tokenPromise??=checked(request(oauthEndpoint,{method:'POST',body:new URLSearchParams({
      grant_type:'refresh_token',client_id:env.GOOGLE_OAUTH_CLIENT_ID,client_secret:env.GOOGLE_OAUTH_CLIENT_SECRET,
      refresh_token:env.GOOGLE_OAUTH_REFRESH_TOKEN,
    })})).then(response=>response.json()).then(({access_token})=>{
      if (typeof access_token!=='string'||!access_token) throw Error('Missing OAuth access token');
      return access_token;
    });
    return tokenPromise;
  }
  async function call(url,method='GET',body,accepted=[200]) {
    return checked(request(url,{method,headers:{authorization:'Bearer '+await token(),...(body?{'content-type':'application/json'}:{})},
      ...(body?{body:JSON.stringify(body)}:{})}),accepted);
  }
  const property=`${consoleBase}/sites/${encodeURIComponent(site)}`;
  const map=`${property}/sitemaps/${encodeURIComponent(sitemapUrl)}`;
  return {
    async verify() {
      const permission=(await (await call(property)).json()).permissionLevel;
      if (!['siteOwner','siteFullUser','siteRestrictedUser'].includes(permission))throw Error('Search Console property access unverified');
      return permission;
    },
    async submitSitemap() {
      await call(map,'PUT',undefined,[200,204]);
    },
    async sitemapStatus() {
      const {lastSubmitted,lastDownloaded,isPending,errors,warnings} = await (await call(map)).json();
      return {lastSubmitted,lastDownloaded,isPending,errors,warnings};
    },
    async inspect(url) {
      const {inspectionResult}=await (await call(inspectEndpoint,'POST',{inspectionUrl:canonicalProductionUrl(url),siteUrl:site})).json();
      if (!inspectionResult?.indexStatusResult)throw Error('Missing URL Inspection index status');
      const {verdict,coverageState,robotsTxtState,indexingState,lastCrawlTime,pageFetchState,userCanonical,googleCanonical} = inspectionResult.indexStatusResult;
      return {verdict,coverageState,robotsTxtState,indexingState,lastCrawlTime,pageFetchState,userCanonical,googleCanonical,
        inspectionLink:inspectionResult.inspectionResultLink};
    },
    async analytics(startDate,endDate) {
      const {rows} = await (await call(property+'/searchAnalytics/query','POST',{
        startDate,endDate,dimensions:['page'],type:'web',dataState:'final',rowLimit:5000,
      })).json();
      return (rows||[]).map(({keys,clicks,impressions,ctr,position})=>({url:keys[0],clicks,impressions,ctr,position}));
    },
  };
}

export function indexNow(key, request) {
  if (!key)return null;
  if (!/^[a-fA-F0-9-]{8,128}$/.test(key))throw Error('Invalid IndexNow key');
  const keyLocation = productionOrigin+'/'+key+'.txt';
  return {
    async verify() {
      const result=await checked(request(keyLocation));
      if ((await result.text()).trim()!==key) throw Error('Production does not serve the configured IndexNow key');
    },
    async notify(urls) {
      if (!urls.length||urls.length>10000)throw Error('IndexNow batch outside protocol bounds');
      const response=await checked(request('https://api.indexnow.org/indexnow',{method:'POST',
        headers:{'content-type':'application/json; charset=utf-8'},body:JSON.stringify({
          host:new URL(productionOrigin).hostname,key,keyLocation,urlList:[...new Set(urls.map(canonicalProductionUrl))],
        })}),[200,202]);
      return response.status===202?'accepted_pending_key_validation':'accepted';
    },
  };
}
