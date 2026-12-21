import {test} from 'node:test';
import assert from 'node:assert/strict';
import {copyFile, mkdir, mkdtemp, readFile, readdir, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {publishReviewedResources} from '../scripts/publish-reviewed-resources.mjs';
import {publicationIndex} from '../scripts/resource-publication.mjs';
import {resourceSitemap} from '../scripts/resource-seo.mjs';

const now=new Date('2026-12-21T04:59:59Z'); // Still December 20 in Québec.
const languages=['fr','en','zh'];
const source='https://www.quebec.ca/editorial-test-fixture';
const cover=new URL('../public/ressources/fenetres-maison/fr/thumbnail.webp',import.meta.url);

async function fixture(t){
  const scratch=await mkdtemp(join(tmpdir(),'reviewed-resources-'));
  t.after(()=>rm(scratch,{recursive:true,force:true}));
  const publicRoot=join(scratch,'public'),queueRoot=join(scratch,'queue');
  await mkdir(publicRoot);
  await mkdir(queueRoot);
  await writeFile(join(publicRoot,'index.json'),'[]\n');
  return {publicRoot,queueRoot};
}
function reviewed(slug,date,extra={}){
  return {
    slug,date,status:'approved',propertyType:'house',
    review:{
      intent:'Original test-only acquisition question '+slug,
      originalContribution:'Fixture demonstrating the staged editorial review process only',
      reviewedOn:'2026-12-18',translationsReviewed:true,sensitivity:'standard',
      imageRightsReference:'fixture copied from own public cover',
      crossDomainReviewReference:'test-only specialist domain review fixture',
      primarySources:[source],
    },
    editions:Object.fromEntries(languages.map(lang=>[
      lang,{title:'Test-only guide '+slug+' '+lang,summary:'A complete summary of the test-only editorial fixture.',
        imageAlt:'Fixture property image',audience:'Fixture readership'},
    ])),
    ...extra,
  };
}
async function stage(root,post,passageSeed=post.slug){
  const folder=join(root,post.slug);
  await mkdir(folder,{recursive:true});
  await writeFile(join(folder,'post.json'),JSON.stringify(post));
  for(const language of languages){
    const edition=post.editions[language],directory=join(folder,language);
    await mkdir(directory,{recursive:true});
    const paragraphs=Array.from({length:5},(_,index)=>'<p>'+('Fixture passage '+passageSeed+' '+index+' ').repeat(10)+'</p>').join('');
    await writeFile(join(directory,'index.html'),`<!doctype html><html lang="${language}"><head><title>${edition.title} | Maison</title>
      <meta name="description" content="${edition.summary}"></head><body><div id="root"><main><article class="resource-story">
      <h1>${edition.title}</h1><time datetime="${post.date}">${post.date}</time><img src="thumbnail.webp" alt="${edition.imageAlt}" width="1200" height="630">
      <h2>Preparation</h2>${paragraphs}<h2>Review</h2><a href="${source}">Source</a><a href="/${language}/">Home</a>
      </article></main></div></body></html>`);
    await copyFile(cover,join(directory,'thumbnail.webp'));
  }
}
const rawIndex=async root=>JSON.parse(await readFile(join(root,'index.json'),'utf8'));

test('dry run is non-mutating, publishes only due editions, rebuilds sitemap eligibility and is idempotent',async t=>{
  const paths=await fixture(t);
  await stage(paths.queueRoot,reviewed('one-due-guide','2026-12-20'));
  await stage(paths.queueRoot,reviewed('two-future-guide','2026-12-21'));
  const preview=await publishReviewedResources({...paths,now});
  assert.deepEqual(preview.due,['one-due-guide']);
  assert.deepEqual(preview.published,[]);
  assert.deepEqual(preview.deferred,['two-future-guide']);
  assert.equal(preview.applied,false);
  assert.deepEqual(await readdir(paths.publicRoot),['index.json']);
  const result=await publishReviewedResources({...paths,now,apply:true});
  assert.equal(result.applied,true);
  assert.deepEqual(result.published,['one-due-guide']);
  assert.deepEqual((await rawIndex(paths.publicRoot)).map(post=>post.slug),['one-due-guide']);
  const index=await publicationIndex(paths.publicRoot,{now});
  assert(!index[0].review);
  for(const language of languages)assert(resourceSitemap(index).includes('/ressources/one-due-guide/'+language+'/'));
  const retry=await publishReviewedResources({...paths,now,apply:true});
  assert.equal(retry.applied,false);
  assert.deepEqual(retry.alreadyPublished,['one-due-guide']);
  const later=new Date('2026-12-21T05:00:00Z');
  await publishReviewedResources({...paths,now:later,apply:true});
  assert.deepEqual((await rawIndex(paths.publicRoot)).map(post=>post.slug),['two-future-guide','one-due-guide']);
});

test('overlapping due and future passages fail atomically without exposing either candidate',async t=>{
  const paths=await fixture(t);
  await stage(paths.queueRoot,reviewed('one-original-guide','2026-12-20'),'identical');
  await stage(paths.queueRoot,reviewed('two-copy-guide','2026-12-21'),'identical');
  await assert.rejects(publishReviewedResources({...paths,now,apply:true}),/Overlapping resource passages/);
  assert.equal(await readFile(join(paths.publicRoot,'index.json'),'utf8'),'[]\n');
  assert.deepEqual(await readdir(paths.publicRoot),['index.json']);
});

test('rejects invalid cover, draft and missing source before any public mutation',async t=>{
  const paths=await fixture(t);
  const post=reviewed('invalid-guide','2026-12-20');
  await stage(paths.queueRoot,post);
  const staged=join(paths.queueRoot,post.slug);
  await writeFile(join(staged,'fr','thumbnail.webp'),'not an image');
  await assert.rejects(publishReviewedResources({...paths,now,apply:true}),/Invalid WebP asset/);
  await stage(paths.queueRoot,post);
  await writeFile(join(staged,'post.json'),JSON.stringify({...post,status:'draft'}));
  await assert.rejects(publishReviewedResources({...paths,now,apply:true}),/Invalid reviewed publication manifest/);
  await writeFile(join(staged,'post.json'),JSON.stringify({...post,review:{...post.review,primarySources:['https://']}}));
  await assert.rejects(publishReviewedResources({...paths,now,apply:true}),/Missing sources/);
  assert.deepEqual(await readdir(paths.publicRoot),['index.json']);
});

test('rejects changes to an already published reviewed edition',async t=>{
  const paths=await fixture(t),post=reviewed('frozen-guide','2026-12-20');
  await stage(paths.queueRoot,post);
  await publishReviewedResources({...paths,now,apply:true});
  const before=await readFile(join(paths.publicRoot,'index.json'),'utf8');
  await stage(paths.queueRoot,post,'edited');
  await assert.rejects(publishReviewedResources({...paths,now,apply:true}),/would overwrite a published resource/);
  assert.equal(await readFile(join(paths.publicRoot,'index.json'),'utf8'),before);
});
