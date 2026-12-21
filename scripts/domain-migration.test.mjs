import assert from 'node:assert/strict';
import {test} from 'node:test';
import worker from '../worker.mjs';

test('old domains and www preserve deep links and campaign queries on permanent redirects', async () => {
  for (const host of ['proprieteenvente.ca', 'www.proprieteenvente.ca', 'www.maisonavendreqc.ca']) {
    const response = await worker.fetch(new Request(`https://${host}/fr/proprietes/100024/?utm_source=google&x=a%2Fb`), {
      ASSETS: {fetch() { throw Error('Redirect must happen before asset handling'); }},
    });
    assert.equal(response.status, 301);
    assert.equal(response.headers.get('location'), 'https://maisonavendreqc.ca/fr/proprietes/100024/?utm_source=google&x=a%2Fb');
  }
});

test('the new apex and Workers preview retain static asset responses', async () => {
  for (const host of ['maisonavendreqc.ca', 'propriete-en-vente.achat-vente-garderie.workers.dev']) {
    const request = new Request(`https://${host}/fr/`);
    const assetResponse = new Response('existing asset', {status: 200});
    const response = await worker.fetch(request, {ASSETS: {fetch(received) {
      assert.equal(received, request);
      return assetResponse;
    }}});
    assert.equal(await response.text(),'existing asset');
    assert.equal(response.headers.get('x-robots-tag'),host==='maisonavendreqc.ca'?null:'noindex, follow');
  }
});

test('crawl rules exclude filtered pages and preview hosts while leaving tracking URLs available', async () => {
  const env={ASSETS:{fetch:()=>new Response('<html></html>',{headers:{'content-type':'text/html'}})}};
  for (const [suffix,expected] of [
    ['?transaction=rent','noindex, follow'],['?type=daycare','noindex, follow'],['?q=Montreal','noindex, follow'],
    ['?utm_source=google&gclid=test',null],['',null],
  ]) {
    const result=await worker.fetch(new Request('https://maisonavendreqc.ca/fr/proprietes/'+suffix),env);
    assert.equal(result.headers.get('x-robots-tag'),expected);
  }
  const robots=await worker.fetch(new Request('https://preview.workers.dev/robots.txt'),env);
  assert.equal(robots.headers.get('x-robots-tag'),'noindex');
  assert.doesNotMatch(await robots.text(),/Sitemap:/i);
  const absent=await worker.fetch(new Request('https://maisonavendreqc.ca/fr/missing/'),{
    ASSETS:{fetch:()=>new Response(null,{status:404})},
  });
  assert.equal(absent.headers.get('x-robots-tag'),'noindex, follow');
});

test('only the production host can serve the exact configured IndexNow verification file', async () => {
  const env={INDEXNOW_KEY:'abababab12341234',ASSETS:{fetch:()=>new Response(null,{status:404})}};
  const path='/abababab12341234.txt';
  const production=await worker.fetch(new Request('https://maisonavendreqc.ca'+path),env);
  assert.equal(await production.text(),env.INDEXNOW_KEY);
  assert.equal((await worker.fetch(new Request('https://preview.workers.dev'+path),env)).status,404);
});

test('optional live availability guard never serves a withdrawn listing or a stale page after a catalogue failure',async context=>{
  let state='published';
  context.mock.method(globalThis,'fetch',async url=>{
    assert.equal(url.origin,'https://catalogue.supabase.co');
    assert.equal(url.searchParams.get('listing_number'),'eq.100013');
    if(state==='failed')return new Response(null,{status:503});
    return Response.json(state==='published'?[{listing_number:100013}]:[]);
  });
  const env={SEO_PUBLIC_CATALOGUE_URL:'https://catalogue.supabase.co',SEO_PUBLIC_CATALOGUE_KEY:'sb_publishable_example',
    ASSETS:{fetch:request=>new Response(new URL(request.url).pathname==='/404.html'?'Missing page':'Listing description')}};
  const request=new Request('https://maisonavendreqc.ca/fr/proprietes/100013/');
  assert.equal((await worker.fetch(request,env)).status,200);
  state='withdrawn';
  const gone=await worker.fetch(request,env);
  assert.equal(gone.status,404);
  assert.equal(await gone.text(),'Missing page');
  assert.equal(gone.headers.get('x-robots-tag'),'noindex, follow');
  state='failed';
  const unavailable=await worker.fetch(request,env);
  assert.equal(unavailable.status,503);
  assert.equal(await unavailable.text(),'');
});

test('HTTP on the canonical domain upgrades to HTTPS with its path and query', async () => {
  const response = await worker.fetch(new Request('http://maisonavendreqc.ca/zh/proprietes/100024/?source=qr'), {
    ASSETS: {fetch() { throw Error('HTTPS redirect must happen before asset handling'); }},
  });
  assert.equal(response.status, 301);
  assert.equal(response.headers.get('location'), 'https://maisonavendreqc.ca/zh/proprietes/100024/?source=qr');
});

test('canonical document security headers preserve asset MIME, cache and preview behavior',async()=>{
  const headers={'content-type':'text/html','cache-control':'public, max-age=0'};
  const env={ASSETS:{fetch:()=>new Response('<html>Fixture</html>',{headers})}};
  const production=await worker.fetch(new Request('https://maisonavendreqc.ca/fr/'),env);
  assert.equal(production.headers.get('content-type'),'text/html; charset=utf-8');
  assert.equal(production.headers.get('cache-control'),headers['cache-control']);
  assert.equal(production.headers.get('x-content-type-options'),'nosniff');
  assert.match(production.headers.get('strict-transport-security'),/max-age=\d+/);
  assert.match(production.headers.get('content-security-policy'),/frame-ancestors 'self'/);
  assert.equal(production.headers.get('x-frame-options'),'SAMEORIGIN');
  assert.match(production.headers.get('permissions-policy'),/geolocation=\(self\)/);
  const preview=await worker.fetch(new Request('https://preview.workers.dev/fr/'),env);
  assert.equal(preview.headers.get('strict-transport-security'),null);
  assert.equal(preview.headers.get('x-frame-options'),null);
  assert.equal(preview.headers.get('x-robots-tag'),'noindex, follow');
  const asset=await worker.fetch(new Request('https://maisonavendreqc.ca/assets/app.js'),{ASSETS:{fetch:()=>new Response('export {}',{headers:{'content-type':'application/javascript','cache-control':'public, max-age=31536000, immutable'}})}});
  assert.equal(asset.headers.get('content-type'),'application/javascript');
  assert.equal(asset.headers.get('cache-control'),'public, max-age=31536000, immutable');
});
