import {access,readFile} from 'node:fs/promises';
import {strict as assert} from 'node:assert';
import {JSDOM} from 'jsdom';
import {isImportedPhotoPath} from '../src/lib/imported-photo-path.ts';
import {cardPhotoSources,cardSizes,desktopHomePhotoMedia,homeBackdropSources,homeRentalSizes} from '../src/lib/card-photo.ts';
import {montesorriIllustration} from '../src/listing-card-data.ts';
import {faqItems} from '../src/faq-data.ts';
import {languageTag,productionOrigin,seoLanguages} from '../src/lib/seo-policy.mjs';
import {sellerGuidePath} from './seller-publication-guide.mjs';
const dist=new URL('../../dist/',import.meta.url);
const sitemap=await readFile(new URL('sitemap.xml',dist),'utf8');
const urls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
assert(urls.length>=6);assert.equal(new Set(urls).size,urls.length);
const titles=new Set(),descriptions=new Set();
let ownImages=0;
// Content-hash cache keys must still point to reviewed, local public assets.
function publicPhotoPath(src,page){
  const match=typeof src==='string'&&/^([^?]+)(?:\?v=[a-f0-9]{12})?$/.exec(src);
  assert(match&&isImportedPhotoPath(match[1]),`Non-public photo: ${page}`);
  return match[1];
}
// Share images must be baseline or progressive JPEGs of exactly 1200×630.
function assertShareJpeg(jpeg,file){
  assert(jpeg[0]===0xff&&jpeg[1]===0xd8,`Not a JPEG: ${file}`);
  for(let offset=2;offset<jpeg.length;){
    const marker=jpeg[offset+1],length=jpeg.readUInt16BE(offset+2);
    if(marker===0xc0||marker===0xc2){assert.equal(jpeg.readUInt16BE(offset+5),630,file);assert.equal(jpeg.readUInt16BE(offset+7),1200,file);return;}
    offset+=2+length;
  }
  assert.fail(`No JPEG size: ${file}`);
}
const resourcesSitemap=await readFile(new URL('resources-sitemap.xml',dist),'utf8');
const resourceUrls=[...resourcesSitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
const commercialSitemap=await readFile(new URL('commercial-sitemap.xml',dist),'utf8');
const commercialUrls=[...commercialSitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
const publicPaths=new Set([...urls,...resourceUrls,...commercialUrls].map(url=>new URL(url).pathname));
const crawlRecords=new Map();
function validateDiscovery(doc,url,source){
  assert(url.startsWith(productionOrigin+'/'));
  assert.equal(doc.querySelectorAll('link[rel=canonical]').length,1,url);
  assert.equal(doc.querySelector('link[rel=canonical]').href,url,url);
  assert.equal(doc.querySelectorAll('meta[name=robots]').length,1,url);
  assert.equal(doc.querySelector('meta[name=robots]').content,'index,follow',url);
  assert(doc.title&&doc.querySelector('meta[name=description]')?.content&&doc.querySelector('main h1')?.textContent,url);
  const alternates=Object.fromEntries([...doc.querySelectorAll('link[hreflang]')].map(link=>[link.hreflang,link.href]));
  assert.deepEqual(Object.keys(alternates).sort(),[...seoLanguages.map(languageTag),'x-default'].sort(),url);
  assert.equal(alternates['x-default'],alternates['fr-CA'],url);
  const entry=[...source.querySelectorAll('urlset > url')].find(node=>node.querySelector('loc')?.textContent===url);
  assert(entry,url);
  assert.deepEqual(Object.fromEntries([...entry.children].filter(node=>node.localName==='link')
    .map(node=>[node.getAttribute('hreflang'),node.getAttribute('href')])),alternates,url);
  for (const node of doc.querySelectorAll('script[type="application/ld+json"]'))JSON.parse(node.textContent);
  crawlRecords.set(url,alternates);
}
const xmlDocument=value=>new JSDOM(value,{contentType:'text/xml'}).window.document;
const coreXml=xmlDocument(sitemap),resourcesXml=xmlDocument(resourcesSitemap),commercialXml=xmlDocument(commercialSitemap);
async function sitemapImages(source,url){
  const entry=[...source.querySelectorAll('urlset > url')].find(node=>node.querySelector('loc')?.textContent===url);
  assert(entry,url);
  const lastmod=entry.querySelector('lastmod')?.textContent;
  assert(lastmod&&Number.isFinite(Date.parse(lastmod))&&Date.parse(lastmod)<=Date.now(),`Missing or invalid lastmod: ${url}`);
  const images=[...entry.getElementsByTagNameNS('http://www.google.com/schemas/sitemap-image/1.1','loc')].map(node=>node.textContent);
  assert.equal(new Set(images).size,images.length,`Duplicate sitemap image: ${url}`);
  for(const image of images){
    const target=new URL(image);
    assert(target.origin===productionOrigin&&!target.search&&!target.hash,`Unstable sitemap image: ${url}`);
    await access(new URL(target.pathname.slice(1),dist));
  }
  return images;
}
function assertPublicFooter(doc,lang,page){
  const footer=doc.querySelector('#root > .home-editorial-footer');
  assert(footer?.querySelector('.home-footer-landscape img[srcset*="footer-landscape-1536.webp"]'),`Missing footer photo: ${page}`);
  assert.equal(footer.querySelector('.home-footer-actions a[href$="#publier"]')?.getAttribute('href'),`/${lang}/#publier`,`Incorrect footer seller link: ${page}`);
  assert(footer.querySelector('.home-footer-shell nav'),`Missing footer navigation: ${page}`);
}
const propertyCount=urls.filter(url=>/\/proprietes\/\d+\/$/.test(new URL(url).pathname)).length/3;
for(const url of urls){
  const route=new URL(url).pathname;
  const html=await readFile(new URL(route.slice(1)+'index.html',dist),'utf8');
  assert(/<meta\s+charset=["']?utf-8["']?\s*\/?\s*>/i.test(Buffer.from(html).subarray(0,1024).toString('utf8')),'UTF-8 declaration must appear in the first 1,024 bytes '+url);
  const doc=new JSDOM(html).window.document;
  validateDiscovery(doc,url,coreXml);
  assert.equal(doc.querySelector('link[rel=canonical]').href,url);
  assert.equal(doc.querySelector('meta[name=robots]').content,'index,follow');
  assert.equal(doc.querySelectorAll('link[hreflang]').length,4);
  assert(doc.querySelector('main h1')?.textContent);
  assert.equal(doc.querySelectorAll('main h1').length,1,`Ambiguous main heading: ${url}`);
  assert(doc.querySelector('#root > main.static-page'),`Missing static content: ${url}`);
  assert(!html.includes('html.js #root'),`Static content is hidden before the app starts: ${url}`);
  assert(doc.querySelector('script[type=module]')?.getAttribute('src').startsWith('/assets/'));
  for(const link of doc.querySelectorAll('link[hreflang]'))assert(urls.includes(link.href));
  assert(!titles.has(doc.title),`Duplicate title: ${url}`);titles.add(doc.title);
  const description=doc.querySelector('meta[name=description]').content;
  assert(!descriptions.has(description),`Duplicate description: ${url}`);descriptions.add(description);
  const lang=/^\/(en|fr|zh)\//.exec(route)?.[1];assert(lang);
  assertPublicFooter(doc,lang,url);
  const reference=/\/proprietes\/(\d+)\/$/.exec(route)?.[1];
  if(route.includes('/taxe-de-bienvenue/'))assert([...doc.querySelectorAll('link[rel=modulepreload]')].some(link=>/\/assets\/welcome-tax-.*\.js$/.test(link.getAttribute('href'))),'Missing calculator module preload '+url);
  const own=reference?`social/properties/${reference}-${lang}.jpg`:'';
  const hasOwn=own&&await readFile(new URL(own,dist)).then(jpeg=>{assertShareJpeg(jpeg,own);return true;},()=>false);
  const image=hasOwn?`https://maisonavendreqc.ca/${own}`:`https://maisonavendreqc.ca/social/og-${lang}.png`;
  if(hasOwn)ownImages++;
  for(const [property,value] of Object.entries({'og:type':'website','og:site_name':'Maison à vendre QC','og:title':doc.title,'og:description':description,'og:url':url,'og:locale':{en:'en_CA',fr:'fr_CA',zh:'zh_CN'}[lang],'og:image':image,'og:image:type':hasOwn?'image/jpeg':'image/png','og:image:width':'1200','og:image:height':'630'})){
    assert.equal(doc.querySelectorAll(`meta[property="${property}"]`).length,1);
    assert.equal(doc.querySelector(`meta[property="${property}"]`).content,value);
  }
  for(const [name,value] of Object.entries({'twitter:card':'summary_large_image','twitter:title':doc.title,'twitter:description':description,'twitter:image':image})){
    assert.equal(doc.querySelectorAll(`meta[name="${name}"]`).length,1);
    assert.equal(doc.querySelector(`meta[name="${name}"]`).content,value);
  }
  assert(doc.querySelector('meta[property="og:image:alt"]')?.content);
  assert(doc.querySelector('meta[name="twitter:image:alt"]')?.content);
  for(const anchor of doc.querySelectorAll('main a[href], .home-editorial-footer a[href]')){
    const target=new URL(anchor.getAttribute('href'),url);
    if(target.origin===new URL(url).origin)assert(publicPaths.has(target.pathname),`Internal link has no public page: ${url} -> ${target.pathname}`);
  }
  if(/^\/(en|fr|zh)\/$/.test(route)){
    assert(doc.querySelector('main.static-home .search-home h1')&&doc.querySelector('.static-home-featured'),`Missing homepage preview: ${url}`);
    assert.equal(doc.querySelector('.home-sale-shortcut')?.getAttribute('href'),`/${lang}/proprietes/?transaction=sale`,url);
    const rentalHost=doc.querySelector('[data-home-rentals]');
    if(rentalHost){
      const rentalSeed=JSON.parse(doc.getElementById('home-rentals-seed').textContent);
      const cover=rentalHost.querySelector('.listing-tile-media > img');
      assert.equal(rentalHost.querySelectorAll('.property-card').length,rentalSeed.length);
      assert.equal(cover?.getAttribute('src'),rentalSeed[0].image);
      assert.equal(cover?.getAttribute('loading'),'eager');
      assert.equal(cover?.getAttribute('fetchpriority'),'high');
      assert.equal(cover?.getAttribute('decoding'),'sync');
      const sources=cardPhotoSources(rentalSeed[0].image,homeRentalSizes);
      assert.equal(cover?.getAttribute('srcset')??undefined,sources.srcSet);
      if(sources.srcSet){
        const preload=doc.querySelector('link[rel="preload"][as="image"][media="(max-width: 600px)"]');
        assert.equal(preload?.getAttribute('imagesrcset'),sources.srcSet);
        assert.equal(preload?.getAttribute('imagesizes'),homeRentalSizes);
        for(const entry of sources.srcSet.split(',')){
          await access(new URL(entry.trim().split(/[ ?]/)[0].slice(1),dist));
        }
      }
    }
    const collections=doc.querySelector('#home-property-types');
    assert(collections?.querySelector('h2')?.textContent, `Missing property collections heading: ${url}`);
    const categoryLinks=[...collections.querySelectorAll('nav a[href]')];
    assert.equal(categoryLinks.length,6,`Missing property collection links: ${url}`);
    assert.equal(new Set(categoryLinks.map(link=>link.href)).size,6,`Duplicate property collection links: ${url}`);
    for(const link of categoryLinks){
      assert(link.textContent.trim()&&link.querySelector('img[srcset]'),`Incomplete property collection link: ${url}`);
    }
    const seed=JSON.parse(doc.getElementById('home-editorial-seed').textContent);
    const stories=[...doc.querySelectorAll('.home-insights article')];
    assert.equal(stories.length,seed.articles.length,`Missing homepage article previews: ${url}`);
    assert(stories.length<=3,`Too many homepage article previews: ${url}`);
    for(const story of stories){
      const href=story.querySelector('a')?.getAttribute('href');
      assert(href?.startsWith('/ressources/')&&href.endsWith(`/${lang}/`),`Incorrect article language: ${url}`);
      assert(story.querySelector('h3')?.textContent && story.querySelector('time')?.dateTime && story.querySelector('.home-insight-summary')?.textContent);
      await access(new URL(href.slice(1)+'index.html',dist));
    }
    for(const faq of faqItems('home',lang)){
      const item=doc.getElementById(faq.id);
      assert.equal(item?.querySelector('summary')?.textContent.trim(),faq.question);
      assert.equal(item?.querySelector('p')?.textContent,faq.answer);
      if(faq.href)assert.equal(item?.querySelector('a')?.getAttribute('href'),faq.href);
    }
    for(const img of doc.querySelectorAll('.home-editorial img, #home-property-types img, .home-footer-closing img')){
      assert(img.width && img.height && img.getAttribute('loading')==='lazy');
      await access(new URL(img.getAttribute('src').slice(1),dist));
      for(const source of (img.getAttribute('srcset')||'').split(',').filter(Boolean)){
        await access(new URL(source.trim().split(' ')[0].slice(1),dist));
      }
    }
  }
  if(/^\/(en|fr|zh)\/proprietes\/$/.test(route)){
    const listingLinks=new Set([...doc.querySelectorAll('main.static-catalogue .static-listing-card a')].map(a=>a.href));
    assert(doc.querySelector('.static-catalogue-results')&&listingLinks.size>=propertyCount,`Missing listing links in initial HTML: ${url}`);
  }
  for(const image of doc.querySelectorAll('.static-listing-cover img, .static-home-mosaic img')){
    const desktopSource=image.closest('.static-home-mosaic')?image.previousElementSibling:null;
    if(desktopSource){
      assert.equal(desktopSource.getAttribute('media'),desktopHomePhotoMedia);
      assert(!image.hasAttribute('src')&&!image.hasAttribute('srcset'));
      const srcSet=desktopSource.getAttribute('srcset');
      const entries=srcSet.split(',');
      const original=entries.at(-1).trim().split(' ')[0];
      publicPhotoPath(original,url);
      assert(srcSet===original||srcSet===homeBackdropSources(original).srcSet);
      for(const entry of entries){
        await access(new URL(entry.trim().split(/[ ?]/)[0].slice(1),dist));
      }
      continue;
    }
    const src=image.getAttribute('src');
    const catalogueCards=image.closest('.static-catalogue-results');
    if(catalogueCards){
      const lead=catalogueCards.querySelector('.static-listing-card:first-child .static-listing-cover img');
      assert.equal(image.getAttribute('loading'),image===lead?'eager':'lazy',url);
      assert.equal(image.getAttribute('fetchpriority'),image===lead?'high':'low',url);
    }
    const homeCards=image.closest('.static-home-listings');
    if(homeCards){
      const lead=homeCards.querySelector('#locations .static-listing-card:first-child .static-listing-cover img');
      if(image===lead){
        assert.equal(image.getAttribute('fetchpriority'),'high');
        assert.notEqual(image.getAttribute('loading'),'lazy');
      }else{
        assert.equal(image.getAttribute('fetchpriority'),'low');
        assert.equal(image.getAttribute('loading'),'lazy');
      }
    }
    if(src===montesorriIllustration){
      assert(image.closest('a')?.href.endsWith('/100047/') && image.getAttribute('alt'),`Unexpected listing illustration: ${url}`);
    }
    await access(new URL((src===montesorriIllustration?src:publicPhotoPath(src,url)).slice(1),dist));
    if(image.getAttribute('srcset')){
      assert.equal(image.getAttribute('srcset'),cardPhotoSources(src,cardSizes).srcSet);
      for(const entry of image.getAttribute('srcset').split(',')){
        await access(new URL(entry.trim().split(/[ ?]/)[0].slice(1),dist));
      }
    }
  }
  if(/\/proprietes\/\d+\/$/.test(route)){
    const preview=doc.querySelector('#root > main.static-property > .static-property-content');
    assert(preview?.querySelector('h1'),`Missing initial property preview: ${url}`);
    const propertyReference=route.split('/').at(-2);
    const viewingLinks=[...preview.querySelectorAll('.static-property-viewing')];
    assert.equal(viewingLinks.length,2,`Missing viewing actions in initial property HTML: ${url}`);
    for(const [index,anchor] of viewingLinks.entries()){
      const href=new URL(anchor.getAttribute('href'),url);
      const params=new URLSearchParams(href.hash.split('?')[1]);
      assert.equal(params.get('listing'),propertyReference,`Incorrect viewing reference: ${url}`);
      assert.equal(params.get('intent'),'viewing');
      assert.equal(params.get('placement'),index===0?'top':'final');
    }
    const previewImage=preview.querySelector('.static-property-media img');
    const galleryImages=await sitemapImages(coreXml,url);
    if(previewImage&&!previewImage.closest('.property-media-illustration')){
      assert(galleryImages.includes(productionOrigin+publicPhotoPath(previewImage.getAttribute('src'),url)),`Missing approved listing cover sitemap image: ${url}`);
      for(const image of galleryImages)assert(isImportedPhotoPath(new URL(image).pathname),`Unapproved gallery sitemap image: ${url}`);
    }else assert.equal(galleryImages.length,0,`Private or illustrative media was indexed: ${url}`);

    if(previewImage){
      const src=previewImage.getAttribute('src');
      assert(!preview.querySelector('.static-property-withheld'),`Unexpected confidential preview image: ${url}`);
      if(src===montesorriIllustration){
        assert(route.endsWith('/100047/') && previewImage.parentElement.querySelector('figcaption')?.textContent,`Missing illustration disclosure: ${url}`);
      }
      await access(new URL((src===montesorriIllustration?src:publicPhotoPath(src,url)).slice(1),dist));
      if(previewImage.hasAttribute('srcset'))assert.equal(previewImage.getAttribute('srcset'),cardPhotoSources(src,'').srcSet);
      for(const source of (previewImage.getAttribute('srcset')||'').split(',').filter(Boolean)){
        const photo=source.trim().split(/\s+/)[0];
        if(!/^\/listing-media\/[a-z0-9-]+\.webp$/i.test(photo))publicPhotoPath(photo.replace(/-640w(?=\.webp(?:\?|$))/i,''),url);
        await access(new URL(photo.split('?')[0].slice(1),dist));
      }
    }
    assert(!/^(?:Property|Propriété|房源) \d+/.test(doc.title),`Reference leads the search title: ${url}`);
    assert(doc.querySelector('.publication-description')?.textContent.trim()||doc.querySelector('.property-summary')?.textContent.trim(),`Missing factual property introduction: ${url}`);
    const summary=doc.querySelector('.property-summary');
    if(summary)assert.notEqual(summary.textContent,doc.querySelector('main h1').textContent,`Summary repeats the heading: ${url}`);
    assert(doc.querySelector('main nav a[href$="/proprietes/"]'),`Missing catalogue breadcrumb: ${url}`);
    const related=[...doc.querySelectorAll('.detail-related a[href]')];
    assert.equal(related.length,Math.min(3,Math.max(0,propertyCount-1)),`Unexpected related property count: ${url}`);
    assert(related.every(anchor=>anchor.href!==url),`Property recommends itself: ${url}`);
    assert.equal(new Set(related.map(anchor=>anchor.href)).size,related.length,`Duplicate related properties: ${url}`);
  }
  assert(!url.includes('#'));assert(!url.includes('demo-'));
}
for(const lang of ['en','fr','zh']){
  const png=await readFile(new URL(`social/og-${lang}.png`,dist));
  assert(png.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')),`Invalid share image: ${lang}`);
  assert.equal(png.toString('ascii',12,16),'IHDR');
  assert.equal(png.readUInt32BE(16),1200);assert.equal(png.readUInt32BE(20),630);
}
const redirects=(await readFile(new URL('_redirects',dist),'utf8')).trim().split(/\r?\n/);
assert.deepEqual(redirects,[...['en','fr','zh'].map(lang=>`/${lang}/proprietes/07427f6d-a560-5b37-9bd4-b0fe0644dc7f/ /${lang}/proprietes/100011/ 301`)]);
for(const rule of redirects){
  const [source,target,status]=rule.split(/\s+/);
  assert(source.startsWith('/')&&!source.startsWith('//'));
  assert(target.startsWith('/')&&!target.startsWith('//'));
  assert.equal(status,'301');
  assert(urls.includes(`https://maisonavendreqc.ca${target}`),`Redirect target missing from sitemap: ${target}`);
}
assert((await readFile(new URL('robots.txt',dist),'utf8')).includes('Allow: /'));
for(const url of resourceUrls){
  const route=new URL(url).pathname;
  const lang=route.split('/')[route.startsWith('/ressources/')?3:1];
  const html=await readFile(new URL(route.slice(1)+'index.html',dist),'utf8');
  assert(/<meta\s+charset=["']?utf-8["']?\s*\/?\s*>/i.test(Buffer.from(html).subarray(0,1024).toString('utf8')),'UTF-8 declaration must appear in the first 1,024 bytes '+url);
  const doc=new JSDOM(html,{url}).window.document;
  validateDiscovery(doc,url,resourcesXml);
  if(route.startsWith('/ressources/')&&route!==sellerGuidePath(lang)){
    const cover=doc.querySelector('main article.resource-story > img');
    assert(cover,'Missing article cover: '+url);
    assert.deepEqual(await sitemapImages(resourcesXml,url),[new URL(cover.getAttribute('src'),url).href],url);
  }

  assert.equal(doc.querySelectorAll('meta[property="og:image"]').length,1,url);
  assert(doc.querySelector('meta[property="og:image"]').content.startsWith(productionOrigin+'/'),url);
  assert(doc.querySelector('script[type="application/ld+json"]'),url);
  assert(!doc.querySelector('main article aside'),'Nested complementary landmark: '+url);
  assertPublicFooter(doc,lang,url);
  for(const anchor of doc.querySelectorAll('main a[href]')){
    const target=new URL(anchor.getAttribute('href'),url);
    if(target.origin!==productionOrigin)continue;

    assert(publicPaths.has(target.pathname),`Invalid resource link: ${url} -> ${target.pathname}`);
  }
}
for(const url of commercialUrls){
  const route=new URL(url).pathname;
  const lang=route.split('/')[1];
  assert(/^\/(?:en|fr|zh)\/commercial\/(?:[a-z0-9-]+\/)?$/.test(route));
  const html=await readFile(new URL(route.slice(1)+'index.html',dist),'utf8');
  assert(/<meta\s+charset=["']?utf-8["']?\s*\/?\s*>/i.test(Buffer.from(html).subarray(0,1024).toString('utf8')),'UTF-8 declaration must appear in the first 1,024 bytes '+url);
  const doc=new JSDOM(html,{url}).window.document;
  validateDiscovery(doc,url,commercialXml);
  if(doc.querySelector('[data-commercial-tool]')){
    const toolMetrics=[...doc.querySelectorAll('script[type=module]')].find(script=>/\/assets\/commercialMetrics-.*\.js$/.test(script.getAttribute('src')??''));
    assert(toolMetrics,'Missing commercial calculator measurement module: '+url);
    await access(new URL(toolMetrics.getAttribute('src').slice(1),dist));
  }
  assertPublicFooter(doc,lang,url);
  assert.equal(doc.querySelectorAll('main h1').length,1,url);
  assert(doc.querySelector('main article.resource-story'),url);
  const moduleScripts=[...doc.querySelectorAll('script[type=module]')].map(script=>script.getAttribute('src'));
  if(doc.querySelector('[data-commercial-tool]')){
    assert.equal(moduleScripts.length,2,url);
    assert(moduleScripts.includes('/commercial-calculators.mjs')&&moduleScripts.some(src=>/\/assets\/commercialMetrics-.*\.js$/.test(src)),url);
  }else assert.equal(moduleScripts.length,0,url);
  assert(doc.querySelector('main header a[href^="/'+lang+'/#"]'),url);
  const entries=[...doc.querySelectorAll('script[type="application/ld+json"]')].map(node=>JSON.parse(node.textContent));
  assert(entries.some(entry=>entry['@type']==='BreadcrumbList'),url);
  assert(entries.some(entry=>['Article','CollectionPage','WebPage'].includes(entry['@type'])&&entry.url===url),url);
  assert(!/\/storage\/v1\/object\/sign\/|"streetAddress"|"photo_paths"/.test(html),url);
  for(const anchor of doc.querySelectorAll('main a[href]')){
    const target=new URL(anchor.getAttribute('href'),url);
    if(target.origin===productionOrigin)assert(publicPaths.has(target.pathname),`Invalid commercial link: ${url} -> ${target.pathname}`);
  }
}
assert.equal(crawlRecords.size,urls.length+resourceUrls.length+commercialUrls.length,'Duplicate sitemap URLs across documents');
for(const [url,alternates] of crawlRecords){
  for(const other of Object.values(alternates))assert.deepEqual(crawlRecords.get(other),alternates,`Mismatched hreflang: ${url} -> ${other}`);
}
const index=xmlDocument(await readFile(new URL('sitemap-index.xml',dist),'utf8'));
assert.deepEqual([...index.querySelectorAll('loc')].map(node=>node.textContent),['/sitemap.xml','/resources-sitemap.xml','/commercial-sitemap.xml'].map(path=>productionOrigin+path));
for(const lang of seoLanguages){
  const route=sellerGuidePath(lang);
  const doc=new JSDOM(await readFile(new URL(route.slice(1)+'index.html',dist),'utf8')).window.document;
  assert(publicPaths.has(route));
  assert.equal(doc.querySelector('meta[name=robots]')?.content,'index,follow');
  assert(doc.querySelector(`a[href="/${lang}/#publier"]`));
}
const notFound=await readFile(new URL('404.html',dist),'utf8');
assert(notFound.includes('noindex,follow'));
assertPublicFooter(new JSDOM(notFound).window.document,'fr','404');
console.log(`Verified ${crawlRecords.size} eligible static pages (${ownImages} with their own listing share image), localized sitemap reciprocity, resource links, seller pages, and the 404 response template.`);
