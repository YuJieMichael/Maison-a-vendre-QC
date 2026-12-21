import {faqPath,faqLabel} from '../src/faq-data.ts';
import {pageSocialMetadata,structuredDataTags} from '../src/seo.ts';
import {productionOrigin,seoLanguages} from '../src/lib/seo-policy.mjs';
import {htmlAlternates,sitemapXml} from './seo-xml.mjs';
import {firstResourceCard,resourceArticlePath,sellerGuidePath} from '../src/resource-articles.ts';
export const locales = seoLanguages;
export const origin = productionOrigin;
export const hub = lang => '/' + lang + '/' + (lang === 'fr' ? 'ressources' : 'resources') + '/';
const title = {fr:'Ressources immobilières au Québec',en:'Québec real estate resources',zh:'魁北克房地产指南'};
const esc = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const article = (slug,lang) => '/ressources/'+slug+'/'+lang+'/';
const editionPaths = pathFor => Object.fromEntries([...locales.map(lang=>[lang,pathFor(lang)]),['x-default',pathFor('fr')]]);
export function metadata(lang,pathFor,title,summary,articleImage){
  const url=origin+pathFor(lang);
  const social=pageSocialMetadata(lang,url,{title,description:summary});
  if(articleImage){
    social.property['og:type']='article';
    social.property['og:image']=social.name['twitter:image']=articleImage;
    social.property['og:image:alt']=social.name['twitter:image:alt']=title;
    delete social.property['og:image:type'];
    delete social.property['og:image:width'];
    delete social.property['og:image:height'];
  }
  const socialTags=Object.entries(social).flatMap(([attribute,fields])=>Object.entries(fields).map(([name,value])=>'<meta '+attribute+'="'+esc(name)+'" content="'+esc(value)+'">')).join('');
  return '<meta name="robots" content="index,follow"><link rel="canonical" href="'+origin+pathFor(lang)+'">'+
    htmlAlternates(editionPaths(pathFor))+socialTags;
}
export function renderHub(lang,posts){
 const cards=posts.map(post=>'<article><h2><a href="'+article(post.slug,lang)+'">'+esc(post.editions[lang].title)+'</a></h2><p>'+esc(post.editions[lang].summary)+'</p></article>').join('');
 const pageUrl=origin+hub(lang);
 const schema=structuredDataTags([{'@context':'https://schema.org','@type':'CollectionPage','@id':pageUrl+'#page',url:pageUrl,name:title[lang],inLanguage:lang,mainEntity:{'@type':'ItemList',itemListElement:posts.map((post,index)=>({'@type':'ListItem',position:index+1,name:post.editions[lang].title,url:origin+article(post.slug,lang)}))}}],hub(lang));
 const lead=firstResourceCard(posts);
 const preload=lead?'<link rel="preload" as="image" fetchpriority="high" href="'+esc(resourceArticlePath(lead.slug,lang)+(lead.editions[lang].image??'thumbnail.webp'))+'">':'';
 return '<!doctype html><html lang="'+(lang==='zh'?'zh-Hans':lang)+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title[lang]+'</title><meta name="description" content="'+title[lang]+' · Maison à vendre QC">'+metadata(lang,hub,title[lang],title[lang]+' · Maison à vendre QC')+schema+preload+'<script type="application/json" id="resource-index-seed">'+JSON.stringify(posts).replaceAll('<','\\u003c')+'</script></head><body><div id="root"><main class="section resources-hub"><header class="resource-heading"><h1>'+title[lang]+'</h1><a href="'+faqPath(lang)+'">'+esc(faqLabel[lang])+'</a></header><div class="resource-cards resource-fallback">'+cards+'</div></main></div></body></html>';
}
export function decorateArticle(html,post,lang){
 const e=post.editions[lang],paths=l=>article(post.slug,l),url=origin+paths(lang);
 const headings=[];
 html=html.replace(/<h2(?: id="section-\d+")?>([^<]+)<\/h2>/g,(_,heading)=>{
  const id='read-'+(headings.length+1);headings.push({id,heading});return '<h2 id="'+id+'">'+heading+'</h2>';
 });
 const contents={fr:'Dans cet article',en:'In this article',zh:'文章目录'}[lang];
 if(headings.length)html=html.replace('</header>','</header><details class="article-contents"><summary>'+contents+'</summary><ol>'+headings.map(h=>'<li><a href="#'+h.id+'">'+h.heading+'</a></li>').join('')+'</ol></details>');
 const organization={'@type':'Organization','@id':origin+'/#organization',name:'Maison à vendre QC',url:origin+'/'};
 const image=new URL(e.image??'thumbnail.webp',url).href;
 const graph=[organization,{'@type':'BlogPosting','@id':url+'#article',headline:e.title,description:e.summary,datePublished:post.date,...(post.updated?{dateModified:post.updated}:{}),inLanguage:lang,image,mainEntityOfPage:url,publisher:{'@id':organization['@id']}},{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:title[lang],item:origin+hub(lang)},{'@type':'ListItem',position:2,name:e.title,item:url}]}];
 return html.replace(/<aside>/g,'<section class="resource-related">').replace(/<\/aside>/g,'</section>').replace(/<html lang="[^"]+"/,'<html lang="'+(lang==='zh'?'zh-Hans':lang)+'"')
  .replace(/(<article class="resource-story"[\s\S]*?<img)(\s[^>]+)>/i,(element,lead,attrs)=>
    /\bfetchpriority=/.test(attrs)?element:lead+attrs+' fetchpriority="high">')
  .replace(/(href=")(\.\.\/\.\.\/[a-z0-9-]+\/(?:en|fr|zh)\/)index\.html(?="|#)/g,'$1$2')
  .replaceAll('href="/'+lang+'/#ressources"','href="'+hub(lang)+'"')
  .replace(/<link\b[^>]*\brel="(?:canonical|alternate)"[^>]*>|<meta\b[^>]*\b(?:property="og:[^"]+"|name="robots")[^>]*>/gi,'')
  .replace('</head>',()=>metadata(lang,paths,e.title,e.summary,image)+'<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')+'</script></head>');
}
export function resourceSitemap(posts){
 const generate = (pathFor,lastmod) => locales.map(l=>({path:pathFor(l),alternates:editionPaths(pathFor),lastmod}));
 return sitemapXml([...generate(hub),...generate(faqPath),...generate(sellerGuidePath),...posts.flatMap(post=>locales.map(l=>({path:article(post.slug,l),alternates:editionPaths(language=>article(post.slug,language)),lastmod:post.updated||post.date,images:[article(post.slug,l)+(post.editions[l].image??'thumbnail.webp')]})))]);
}
