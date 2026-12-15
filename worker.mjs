import {hasSearchFilters,isCataloguePath,productionOrigin as canonicalOrigin} from './frontend/src/lib/seo-policy.mjs';
import {publishedReferenceExists} from './frontend/src/lib/public-catalogue-request.mjs';
const redirectedHosts = new Set([
  'proprieteenvente.ca',
  'www.proprieteenvente.ca',
  'www.maisonavendreqc.ca',
]);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (redirectedHosts.has(url.hostname) || (url.hostname === 'maisonavendreqc.ca' && url.protocol === 'http:')) {
      return Response.redirect(`${canonicalOrigin}${url.pathname}${url.search}`, 301);
    }
    const nonProduction = url.origin !== canonicalOrigin;
    if (nonProduction && url.pathname === '/robots.txt') {
      // A crawler must be able to fetch the response to observe its noindex header.
      return new Response('User-agent: *\nAllow: /\n', {
        headers:{'content-type':'text/plain; charset=utf-8','x-robots-tag':'noindex'},
      });
    }
    const indexNowKey = env.INDEXNOW_KEY;
    if (!nonProduction && typeof indexNowKey === 'string' && /^[a-fA-F0-9-]{8,128}$/.test(indexNowKey) &&
        url.pathname === `/${indexNowKey}.txt`) {
      return new Response(request.method==='HEAD'?null:indexNowKey,{
        headers:{'content-type':'text/plain; charset=utf-8','cache-control':'public, max-age=300'},
      });
    }
    const response = await env.ASSETS.fetch(request);
    const filtered = isCataloguePath(url.pathname) && hasSearchFilters(url.searchParams);
    const listing = /^\/(?:en|fr|zh)\/proprietes\/(\d+)\/$/.exec(url.pathname);
    if (!nonProduction&&listing&&response.status===200&&(env.SEO_PUBLIC_CATALOGUE_URL||env.SEO_PUBLIC_CATALOGUE_KEY)) {
      let active;
      try {
        active=await publishedReferenceExists(env.SEO_PUBLIC_CATALOGUE_URL,env.SEO_PUBLIC_CATALOGUE_KEY,listing[1]);
      } catch {
        return new Response(null,{status:503,headers:{'cache-control':'no-store','retry-after':'60'}});
      }
      if (!active) {
        const unavailable=await env.ASSETS.fetch(new Request(new URL('/404.html',url),{method:request.method}));
        return new Response(unavailable.status===200?unavailable.body:null,{status:404,
          headers:{'x-robots-tag':'noindex, follow','cache-control':'no-store','content-type':'text/html; charset=utf-8'}});
      }
    }
    if (!nonProduction && !filtered && response.status !== 404 && response.status !== 410 && url.pathname!=='/seo-catalogue-revision.json') return response;
    const tagged = new Response(response.body,response);
    tagged.headers.set('x-robots-tag','noindex, follow');
    if (!filtered || !tagged.headers.get('content-type')?.includes('text/html') || request.method==='HEAD' ||
        typeof HTMLRewriter==='undefined') return tagged;
    // The catalogue UI continues to handle filters. Remove incompatible discovery signals from the shell.
    return new HTMLRewriter()
      .on('meta[name="robots"]',{element:element=>element.setAttribute('content','noindex,follow')})
      .on('link[hreflang]',{element:element=>element.remove()})
      .on('link[rel="canonical"]',{element:element=>element.remove()})
      .on('script[type="application/ld+json"]',{element:element=>element.remove()})
      .transform(tagged);
  },
};
