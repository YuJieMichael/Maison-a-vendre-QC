import {access,readdir,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {seoLanguages} from '../src/lib/seo-policy.mjs';
import {JSDOM} from 'jsdom';
import {commercialPages} from './commercial-plan.mjs';

export const baselineResourceSlugs = new Set(`acheter-commerce-stock charges-condo-comparer condo-demenagement-ascenseur entrepot-livraisons
entreprise-passation fenetres-maison garderie-amenagement garderie-repas hotel-lingerie immeuble-commercial-vacance
local-commercial-loyer-additionnel loyer-et-electricite maison-chauffee-hiver motel-nuitees plex-compteur-commun
plex-occupation-revenus preparer-maison-vente terrain-acces-hiver terrain-branchement vendre-commerce-abonnements
vendre-condo-stationnement vendre-garderie-inventaire vendre-hotel-chambres vendre-plex-etat-locatif vendre-terrain-etudes`.split(/\s+/));
const date = value => typeof value==='string'&&/^\d{4}-\d\d-\d\d$/.test(value)&&
  Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;
const useful = (value,min=1) => typeof value==='string'&&value.trim().length>=min;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const normalize = value => value.normalize('NFKC').replace(/[\p{P}\p{Z}]+/gu,' ').trim().toLowerCase();
const commercialTypes=new Set(['hotel-motel','daycare','business','commercial']);
const reservedCommercialIntents=new Set(commercialPages.flatMap(page=>[page.id,page.intent]));

function passageSet(article) {
  return new Set([...article.querySelectorAll('p, li, dd')].map(node=>normalize(node.textContent))
    .filter(passage=>passage.length>=70));
}

function closeDuplicate(first,second) {
  const comparable=Math.min(first.size,second.size);
  return comparable>=4&&[...first].filter(passage=>second.has(passage)).length/comparable>=0.65;
}


export function validPrimarySource(value) {
  if(typeof value!=='string')return false;
  try {
    const url=new URL(value);
    return url.protocol==='https:'&&!url.username&&!url.password&&url.hostname.includes('.');
  } catch {
    return false;
  }
}
function validateReview(post) {
  const review=post.review;
  if (post.status!=='published'||!review||!useful(review.intent,12)||!useful(review.originalContribution,30)||
      !date(review.reviewedOn)||review.reviewedOn>post.date||review.translationsReviewed!==true||
      !['standard','sensitive'].includes(review.sensitivity)||
      review.sensitivity==='sensitive'&&!useful(review.subjectMatterReviewReference,6)||
      !useful(review.imageRightsReference,6)||!useful(review.crossDomainReviewReference,12)||!Array.isArray(review.primarySources)||!review.primarySources.length||
      review.primarySources.some(source=>!validPrimarySource(source))) {
    throw Error('Incomplete editorial review for '+post.slug);
  }
}

export async function publicationIndex(root,{checkFiles=true,now=new Date()}={}) {
  const raw=JSON.parse(await readFile(join(root,'index.json'),'utf8'));
  if (!Array.isArray(raw))throw Error('Expected a resource publication inventory');
  const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
  const slugs=new Set();
  const signatures=new Set();
  const approved=[];
  const commercialIntents=new Set();
  const compareEditions=checkFiles&&raw.some(post=>post&&!baselineResourceSlugs.has(post.slug));
  const editions=[];
  for (const post of raw) {
    if (!post||!slugPattern.test(post.slug)||slugs.has(post.slug)||!date(post.date)||post.date>today||post.draft||
        (post.updated&&(!date(post.updated)||post.updated<post.date||post.updated>today)))throw Error('Invalid, duplicate or unpublished resource in the public tree');
    slugs.add(post.slug);
    if (!baselineResourceSlugs.has(post.slug)){
      validateReview(post);
      const intent=post.review.commercialIntent;
      if(intent!==undefined||commercialTypes.has(post.propertyType)){
        if(typeof intent!=='string'||!slugPattern.test(intent)||reservedCommercialIntents.has(intent)||commercialIntents.has(intent)){
          throw Error('Choose a distinct commercial editorial intent for '+post.slug);
        }
        commercialIntents.add(intent);
      }
    }
    for (const language of seoLanguages) {
      const edition=post.editions?.[language];
      const image=edition?.image??'thumbnail.webp';
      if (!edition||!useful(edition.title,8)||!useful(edition.summary,20)||!useful(edition.imageAlt)||!useful(edition.audience)||
          !/^[\w-]+\.(?:avif|webp|jpe?g|png)$/.test(image))throw Error('Incomplete resource edition '+post.slug+'/'+language);
      const signature=language+':'+normalize(edition.title);
      if (signatures.has(signature))throw Error('Duplicate localized resource title '+post.slug+'/'+language);
      signatures.add(signature);
      if (checkFiles) {
        const folder=join(root,post.slug,language);
        const [html]=await Promise.all([readFile(join(folder,'index.html'),'utf8'),access(join(folder,image))]);
        if (!html.includes('article class="resource-story"'))throw Error('Missing article template '+post.slug+'/'+language);
        if (compareEditions) {
          const dom=new JSDOM(html);
          try {
            const article=dom.window.document.querySelector('article.resource-story');
            const headings=[...article.querySelectorAll('h2')];
            const links=[...article.querySelectorAll('a[href]')].map(node=>node.getAttribute('href'));
            if(!baselineResourceSlugs.has(post.slug)&&(article.textContent.replace(/\s/g,'').length<500||headings.length<2||
                !post.review.primarySources.every(source=>links.includes(source))||
                !links.some(link=>/^\/(?:fr|en|zh|ressources)\//.test(link)))) {
              throw Error('Missing substantive content, cited sources or discovery links '+post.slug+'/'+language);
            }
            editions.push({slug:post.slug,language,passages:passageSet(article)});
          } finally { dom.window.close(); }
        }
      }
    }
    const {review, ...publicPost}=post;
    approved.push(publicPost);
  }
  if (checkFiles) {
    for (const entry of await readdir(root,{withFileTypes:true})) {
      if (entry.isDirectory()&&!slugs.has(entry.name))throw Error('Unlisted resource directory in the public tree: '+entry.name);
    }
  }
  for(const edition of editions){
    if(baselineResourceSlugs.has(edition.slug))continue;
    const duplicate=editions.find(other=>other.slug!==edition.slug&&other.language===edition.language&&
      closeDuplicate(edition.passages,other.passages));
    if(duplicate)throw Error(`Overlapping resource passages: ${edition.slug}/${edition.language} and ${duplicate.slug}`);
  }
  return approved;
}
