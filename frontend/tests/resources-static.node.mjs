import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access,mkdir,mkdtemp,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {faqItems,faqPath} from '../src/faq-data.ts';
import {faqDocument} from '../scripts/faq-html.mjs';
import {resourceSitemap} from '../scripts/resource-seo.mjs';
import {languageHref,pathLanguage,routeHash} from '../src/seo.ts';
import {selectHomeResources} from '../src/resource-articles.ts';
import {publicationIndex,baselineResourceSlugs} from '../scripts/resource-publication.mjs';
const languages=['fr','en','zh'];
const root=new URL('../public/ressources/',import.meta.url);
const posts=JSON.parse(await readFile(new URL('index.json',root),'utf8'));
test('excludes drafts and rejects a new edition that repeats passages from another guide',async()=>{
 const scratch=await mkdtemp(join(tmpdir(),'resource-review-'));
 try {
  const now=new Date('2026-12-15T12:00:00Z');
  const source='https://www.quebec.ca/test-resource';
  const base={date:'2026-12-10',status:'published',review:{intent:'Prepare an original property comparison',
   originalContribution:'A tested checklist for recording property characteristics',
   reviewedOn:'2026-12-09',translationsReviewed:true,sensitivity:'standard',imageRightsReference:'asset-approved',crossDomainReviewReference:'Reviewed specialist domain overlap',primarySources:[source]}};
  const candidate=(slug,title)=>({...base,slug,editions:Object.fromEntries(languages.map(lang=>[
    lang,{title,summary:'A complete introduction to the reporting checklist',imageAlt:'Review illustration',audience:'Property owners'},
  ]))});
  const first=candidate('first-new-resource','An original approach to checking property records');
  const second=candidate('second-new-resource','Another approach to checking property records');
  const writeIndex=rows=>writeFile(join(scratch,'index.json'),JSON.stringify(rows));
  await writeIndex([{...first,draft:true}]);
  await assert.rejects(publicationIndex(scratch,{now}),/unpublished resource/);
  const paragraphs=Array.from({length:5},(_,index)=>'<p>'+('Distinct factual passage '+index+' ').repeat(6)+'</p>').join('');
  async function writeEditions(record) {
   for(const lang of languages){
    const dir=join(scratch,record.slug,lang);
    await mkdir(dir,{recursive:true});
    await writeFile(join(dir,'index.html'),`<article class="resource-story"><h2>Preparation</h2>${paragraphs}<h2>Follow-up</h2><a href="${source}">Source</a><a href="/${lang}/">Home</a></article>`);
    await writeFile(join(dir,'thumbnail.webp'),'');
   }
  }
  await writeEditions(first);
  await writeIndex([{...first,review:{...first.review,sensitivity:'sensitive'}}]);
  await assert.rejects(publicationIndex(scratch,{now}),/Incomplete editorial review/);
  await writeIndex([{...first,propertyType:'business',review:{...first.review,commercialIntent:'restaurant-acquisition-due-diligence'}}]);
  await assert.rejects(publicationIndex(scratch,{now}),/Choose a distinct commercial editorial intent/);
  await writeIndex([first]);
  const approved=await publicationIndex(scratch,{now});
  assert.equal(approved[0].review,undefined);
  for(const lang of languages)assert(resourceSitemap(approved).includes('/ressources/first-new-resource/'+lang+'/'));
  await writeEditions(second);
  await writeIndex([first,second]);
  await assert.rejects(publicationIndex(scratch,{now}),/Overlapping resource passages/);
 } finally { await rm(scratch,{recursive:true,force:true}); }
});
test('all handoff guides have three complete local editions and images',async()=>{
 assert(posts.length>=25);
 assert.equal(new Set(posts.map(post=>post.slug)).size,posts.length);
 for(const slug of baselineResourceSlugs)assert(posts.some(post=>post.slug===slug));
 for(const post of posts)for(const lang of languages){
  const edition=post.editions[lang];assert(edition.title&&edition.summary);
  const html=await readFile(new URL(`${post.slug}/${lang}/index.html`,root),'utf8');
  assert(html.includes('resource-story'));
  await access(new URL(`${post.slug}/${lang}/${edition.image??'thumbnail.webp'}`,root));
 }
});
test('all forty FAQs remain on the static hub, with full answers in each language',()=>{
 for(const lang of languages){const items=faqItems('hub',lang);assert.equal(items.length,40);
  const html=faqDocument(lang,'https://maisonavendreqc.ca',languages);
  for(const item of items){assert(item.answer);assert(html.includes(`id="${item.id}"`));assert(!item.href?.includes('#faq-'));}
 }
});
test('resource routing is localized and existing catalogue/form routes retain their behavior',()=>{
 for(const lang of languages){
  assert.equal(routeHash(faqPath(lang),'','#faq-langues'),'#faq');
  assert.equal(routeHash(faqPath(lang),'','#topic-listing'),'#faq');
  assert.equal(languageHref(lang,faqPath('fr')),faqPath(lang));
  assert.equal(pathLanguage(`/ressources/loyer-et-electricite/${lang}/`),lang);
  assert.equal(routeHash(`/${lang}/proprietes/100053/`),'#propriete/100053');
  assert.equal(routeHash(`/${lang}/`,'','#acheter'),'#acheter');
 }
 const sitemap=resourceSitemap(posts);assert.equal((sitemap.match(/<loc>/g)||[]).length,languages.length*(posts.length+3));
 for(const lang of languages)assert(faqItems('hub',lang).some(item=>item.href===`/ressources/publier-une-annonce/${lang}/`));
});
test('homepage resources follow new publications and skip drafts and incomplete editions',()=>{
 const edition={title:'Complete edition',summary:'A short description',imageAlt:'A property guide cover',audience:'Owners'};
 const post=(slug,date,editions={fr:edition,zh:edition})=>({slug,date,editions});
 const index=[
  post('first-guide','2020-01-01'),
  post('second-guide','2020-01-02'),
  {...post('draft-guide','2020-01-06'),draft:true},
  post('incomplete-guide','2020-01-05',{fr:edition,zh:{...edition,summary:''}}),
  post('scheduled-guide','9999-01-01'),
  post('latest-guide','2020-01-04'),
 ];
 assert.deepEqual(selectHomeResources(index,'zh').slice(0,3).map(post=>post.href),[
  '/ressources/latest-guide/zh/','/ressources/second-guide/zh/','/ressources/first-guide/zh/',
 ]);
 assert.equal(selectHomeResources(index,'fr')[0].href,'/ressources/incomplete-guide/fr/');
 assert.deepEqual(selectHomeResources(index,'en'),[]);
});
