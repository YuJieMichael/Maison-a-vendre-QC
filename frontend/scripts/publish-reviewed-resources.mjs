import {cp, lstat, mkdir, mkdtemp, readFile, readdir, rename, rm, writeFile} from 'node:fs/promises';
import {dirname, extname, join, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {isDeepStrictEqual} from 'node:util';
import {JSDOM} from 'jsdom';
import {seoLanguages} from '../src/lib/seo-policy.mjs';
import {sellerGuideSlug, resourceCollections} from '../src/resource-articles.ts';
import {publicationIndex,validPrimarySource} from './resource-publication.mjs';

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const assetPattern = /^[a-z0-9][a-z0-9_-]*\.(?:avif|webp|jpe?g|png|svg)$/i;
const releaseDay = now => new Intl.DateTimeFormat('en-CA',{
  timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit',
}).format(now);
const validDate = value => typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&
  Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;
const text = value => String(value??'').replace(/\s+/g,' ').trim();

function fail(message) {
  throw new Error(message);
}
async function fileBytes(path) {
  const stat=await lstat(path);
  if(!stat.isFile()||!stat.size)fail('Expected a nonempty regular file: '+path);
  return readFile(path);
}

function checkSvg(bytes,path) {
  const dom=new JSDOM(bytes.toString('utf8'),{contentType:'image/svg+xml'});
  try {
    const document=dom.window.document;
    if(document.documentElement.localName!=='svg'||document.querySelector('script,foreignObject,iframe,object,embed'))fail('Unsafe SVG: '+path);
    for(const node of document.querySelectorAll('*'))for(const attr of node.attributes){
      if(/^on/i.test(attr.name)||(/(?:^|:)href$/i.test(attr.name)&&!attr.value.startsWith('#')))fail('Unsafe SVG reference: '+path);
    }
  } finally {dom.window.close();}
}
async function checkAsset(path) {
  const bytes=await fileBytes(path),extension=extname(path).toLowerCase();
  const ascii=(start,end)=>bytes.subarray(start,end).toString('ascii');
  switch(extension){
    case '.webp': if(bytes.length<20||ascii(0,4)!=='RIFF'||ascii(8,12)!=='WEBP'||bytes.readUInt32LE(4)+8!==bytes.length)fail('Invalid WebP asset: '+path); break;
    case '.png': if(bytes.length<33||!bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))||ascii(12,16)!=='IHDR'||!bytes.readUInt32BE(16)||!bytes.readUInt32BE(20))fail('Invalid PNG asset: '+path); break;
    case '.jpeg':
    case '.jpg': if(bytes[0]!==0xff||bytes[1]!==0xd8||bytes.at(-2)!==0xff||bytes.at(-1)!==0xd9)fail('Invalid JPEG asset: '+path); break;
    case '.avif': if(ascii(4,8)!=='ftyp'||!['avif','avis'].includes(ascii(8,12)))fail('Invalid AVIF asset: '+path); break;
    case '.svg': checkSvg(bytes,path); break;
    default: fail('Unsupported editorial asset: '+path);
  }
}

async function validateEdition(folder,post,language) {
  const edition=post.editions[language];
  const image=edition.image??'thumbnail.webp';
  if(!assetPattern.test(image)||image.toLowerCase().endsWith('.svg'))fail('Invalid cover: '+post.slug+'/'+language);
  const entries=await readdir(folder,{withFileTypes:true});
  for(const entry of entries){
    if(!entry.isFile()||(entry.name!=='index.html'&&!assetPattern.test(entry.name)))fail('Unexpected edition file: '+join(folder,entry.name));
    if(entry.name!=='index.html')await checkAsset(join(folder,entry.name));
  }
  const dom=new JSDOM(await fileBytes(join(folder,'index.html')));
  try {
    const document=dom.window.document;
    const article=document.querySelector('#root > main > article.resource-story');
    const articleLanguage=document.documentElement.lang;
    if(!article||(language==='zh'?!['zh','zh-Hans'].includes(articleLanguage):articleLanguage!==language))fail('Invalid article structure or language: '+post.slug+'/'+language);
    if(document.querySelector('script,iframe,object,embed,form,base,meta[http-equiv]'))fail('Unexpected interactive content: '+post.slug+'/'+language);
    if(article.querySelectorAll('h1').length!==1||text(article.querySelector('h1')?.textContent)!==text(edition.title)||
       !document.title.includes(edition.title)||text(document.querySelector('meta[name="description"]')?.content)!==text(edition.summary)||
       !article.querySelector('time[datetime="'+post.date+'"]'))fail('Article metadata differs from reviewed edition: '+post.slug+'/'+language);
    for(const node of document.querySelectorAll('*'))for(const attr of node.attributes){
      if(/^on/i.test(attr.name)||(/^(?:src|href|srcset)$/i.test(attr.name)&&/^\s*(?:javascript|data):/i.test(attr.value)))fail('Unsafe article attribute: '+post.slug+'/'+language);
    }
    const images=[...article.querySelectorAll('img')];
    const cover=images.find(node=>node.getAttribute('src')===image);
    if(!cover||text(cover.alt)!==text(edition.imageAlt))fail('Cover or alternative text differs: '+post.slug+'/'+language);
    for(const node of article.querySelectorAll('img[srcset],source[srcset]')){
      const sources=node.getAttribute('srcset').split(',').map(value=>value.trim().split(/\s+/)[0]);
      if(sources.some(src=>!assetPattern.test(src)||!entries.some(entry=>entry.name===src)))fail('Missing local responsive image: '+post.slug+'/'+language);
    }
    for(const node of images){
      const src=node.getAttribute('src');
      if(!src||!assetPattern.test(src)||!text(node.alt)||!node.width||!node.height||!entries.some(entry=>entry.name===src))fail('Missing local article image: '+post.slug+'/'+language);
    }
  } finally {dom.window.close();}
}

async function readStagedPost(queueRoot,entry) {
  if(!entry.isDirectory()||!slugPattern.test(entry.name)||entry.name===sellerGuideSlug)fail('Invalid staged article directory: '+entry.name);
  const folder=join(queueRoot,entry.name);
  const entries=await readdir(folder,{withFileTypes:true});
  if(entries.length!==seoLanguages.length+1||
    !entries.some(item=>item.name==='post.json'&&item.isFile())||
    seoLanguages.some(language=>!entries.some(item=>item.name===language&&item.isDirectory())))fail('Staged article must contain post.json and three editions: '+entry.name);
  const raw=JSON.parse(await fileBytes(join(folder,'post.json')));
  if(raw.slug!==entry.name||raw.status!=='approved'||raw.draft||!validDate(raw.date)||
      !raw.editions||Object.keys(raw.editions).length!==seoLanguages.length||
      seoLanguages.some(language=>!raw.editions[language])||
      (raw.propertyType!==undefined&&!resourceCollections.includes(raw.propertyType)))fail('Invalid reviewed publication manifest: '+entry.name);
  if(!raw.review||typeof raw.review.crossDomainReviewReference!=='string'||raw.review.crossDomainReviewReference.trim().length<12||
      !Array.isArray(raw.review.primarySources)||!raw.review.primarySources.length||raw.review.primarySources.some(source=>!validPrimarySource(source)))fail('Missing sources or cross-domain editorial review: '+entry.name);
  const post={...raw,status:'published'};
  for(const language of seoLanguages)await validateEdition(join(folder,language),post,language);
  return {folder,post};
}

async function identicalEdition(staged,published) {
  const stagedFiles=(await readdir(staged)).sort();
  const publishedFiles=(await readdir(published)).sort();
  if(!isDeepStrictEqual(stagedFiles,publishedFiles))return false;
  for(const file of stagedFiles){
    if(!(await fileBytes(join(staged,file))).equals(await fileBytes(join(published,file))))return false;
  }
  return true;
}
async function publishedMatches(root,folder,post,existing) {
  if(!isDeepStrictEqual(existing,post))return false;
  for(const language of seoLanguages){
    if(!await identicalEdition(join(folder,language),join(root,post.slug,language)))return false;
  }
  return true;
}

function prependIndex(original,posts,oldCount){
  const bracket=original.indexOf('[');
  const records=posts.map(post=>JSON.stringify(post,null,2).split('\n').map(line=>'  '+line).join('\n')).join(',\n');
  return original.slice(0,bracket+1)+'\n'+records+(oldCount?',':'')+original.slice(bracket+1);
}

/** Validate reviewed editions in an isolated tree; promote only the due publications. */
export async function publishReviewedResources({publicRoot,queueRoot,apply=false,now=new Date()}){
  const root=resolve(publicRoot),queue=resolve(queueRoot),today=releaseDay(now);
  if(root===queue||queue.startsWith(root+'/')||queue.startsWith(root+'\\'))fail('The editorial queue must be outside the public tree.');
  if(!(await lstat(root)).isDirectory())fail('Resource root must be a directory.');
  const lock=join(dirname(root),'.resource-publication.lock');
  await mkdir(lock); // An interrupted run leaves the lock for recovery; never overwrite it.
  let scratch,keepRecovery=false;
  try {
    await publicationIndex(root,{now});
    const original=await readFile(join(root,'index.json'),'utf8');
    const current=JSON.parse(original);
    const existing=new Map(current.map(post=>[post.slug,post]));
    const queued=[],alreadyPublished=[];
    for(const entry of await readdir(queue,{withFileTypes:true})){
      if(entry.name==='.gitkeep'&&entry.isFile())continue;
      const staged=await readStagedPost(queue,entry);
      const {post,folder}=staged;
      if(!validDate(post.review.reviewedOn)||post.review.reviewedOn>today)fail('Review must already have occurred: '+post.slug);
      const published=existing.get(post.slug);
      if(published){
        if(!await publishedMatches(root,folder,post,published))fail('Staged edition would overwrite a published resource: '+post.slug);
        alreadyPublished.push(post.slug);
      } else queued.push(staged);
    }
    queued.sort((a,b)=>b.post.date.localeCompare(a.post.date)||a.post.slug.localeCompare(b.post.slug));
    const due=queued.filter(entry=>entry.post.date<=today),future=queued.filter(entry=>entry.post.date>today);
    const result={today,due:due.map(entry=>entry.post.slug),deferred:future.map(entry=>entry.post.slug),alreadyPublished,published:[],applied:false};
    if(!queued.length)return result;

    // Test every staged edition together, including future ones, before deciding to promote any.
    scratch=await mkdtemp(join(dirname(root),'.resource-publication-'));
    const candidate=join(scratch,'candidate'),backup=join(scratch,'previous');
    await cp(root,candidate,{recursive:true,errorOnExist:true,force:false});
    for(const {folder,post} of queued){
      const destination=join(candidate,post.slug);
      await mkdir(destination);
      for(const language of seoLanguages)await cp(join(folder,language),join(destination,language),{recursive:true,errorOnExist:true,force:false});
    }
    await writeFile(join(candidate,'index.json'),prependIndex(original,queued.map(entry=>entry.post),current.length));
    const validationDay=queued[0].post.date>today?new Date(queued[0].post.date+'T12:00:00Z'):now;
    await publicationIndex(candidate,{now:validationDay});
    if(!apply||!due.length)return result;

    // The candidate promoted to public must contain only editions that are due.
    for(const {post} of future)await rm(join(candidate,post.slug),{recursive:true});
    await writeFile(join(candidate,'index.json'),prependIndex(original,due.map(entry=>entry.post),current.length));
    await publicationIndex(candidate,{now});

    // A fresh checkout is the only publication target. Keep the original intact
    // until every candidate file and index entry has passed the gate.
    await rename(root,backup);
    try {
      await rename(candidate,root);
    } catch(error) {
      try {await rename(backup,root);}
      catch(rollbackError){keepRecovery=true;throw new Error('Publication rollback failed; recover original at '+backup,{cause:rollbackError});}
      throw error;
    }
    result.published=result.due;
    result.applied=true;
    return result;
  } finally {
    if(!keepRecovery){
      if(scratch)await rm(scratch,{recursive:true,force:true});
      await rm(lock,{recursive:true,force:true});
    }
  }
}

if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  const args=process.argv.slice(2);
  if(args.some(arg=>arg!=='--apply')||args.length>1)fail('Usage: node frontend/scripts/publish-reviewed-resources.mjs [--apply]');
  const root=fileURLToPath(new URL('../../',import.meta.url));
  const result=await publishReviewedResources({
    publicRoot:join(root,'frontend','public','ressources'),
    queueRoot:join(root,'editorial','queue'),
    apply:args.includes('--apply'),
  });
  console.log(JSON.stringify(result,null,2));
}
