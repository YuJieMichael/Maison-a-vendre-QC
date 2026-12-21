import {detailFeatures,propertyFeatureGroups,roomCount,roomDimensions} from '../src/property-feature-groups.ts';
import {propertyHighlights} from '../src/property-highlights.ts';
import {propertyActionCopy,propertyEnquiryHref,viewingLabel} from '../src/property-actions.ts';
import {SpecializedLinks} from '../src/specialized-links.ts';
import {DescriptionLayout} from '../src/description-layout.ts';
import {homeHeroCover,selectHomeHeroListings,selectHomeLatestListings,selectFeaturedRentals,homeLifestyleTitle,homeSearchIntro,homeSaleBrowseLabel,homeRentalCopy,homeSaleTitle,isRental} from '../src/home-lifestyle.ts';
import {createElement} from 'react';
import {renderToStaticMarkup,renderToString} from 'react-dom/server';
import {HomeEditorial,HomeOfferAnnouncement,SiteFooter} from '../src/home-editorial.ts';
import {faqPath,faqLabel} from '../src/faq-data.ts';
import {HomePropertyCollections} from '../src/home-property-collections.ts';
import {selectHomeResources} from '../src/resource-articles.ts';
import {listingCardContent,listingCardMedia,listingIllustration,listingIllustrationLabel,listingPhotoWithheld} from '../src/listing-card-data.ts';
import {publicListingCopy} from '../src/lib/public-property-copy.ts';
import {access,readFile,writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer,loadEnv} from 'vite';
import react from '@vitejs/plugin-react';
import {origin,languages,homePath,catalogueHref,cataloguePath,propertyPath,pageSeo,pageSocialMetadata,seoCopy,categories,categoryPath,categoryCopy,propertyHeading,propertySummary,cityPages,cityPath,citySlug,cityCopy,cityPageSeo,structuredData,structuredDataTags,welcomeTaxPath,welcomeTaxSeo,propertyShareImage} from '../src/seo.ts';
import {overviewTitle,propertyOverview} from '../src/property-overview.ts';
import {propertyDetailCopy} from '../src/property-detail-copy.ts';
import {relatedListings} from '../src/listing-navigation.ts';
import {isImportedPhotoPath} from '../src/lib/imported-photo-path.ts';
import {hotelAcquisitionCopy} from '../src/hotel-acquisition-copy.ts';
import {commercialSummaryCopy,commercialSummaryRows} from '../src/commercial-summary.ts';
import {commercialIntakeCopy} from '../src/commercial-listing-copy.ts';
import {listingsCopy} from '../src/listings-copy.ts';
import {publicationCopy} from '../src/publication-copy.ts';
import {compareNewest} from '../src/lib/catalogue-order.ts';
import {cardPhotoSources,cardSizes,galleryPhotoSizes,listingPhotoDimensions,homePhotoSizes,homeBackdropSources,desktopHomePhotoMedia,versionedListingPhoto} from '../src/lib/card-photo.ts';
import {virtualTour} from '../src/lib/virtual-tour.ts';
import {hasSearchFilters} from '../src/lib/seo-policy.mjs';
import {htmlAlternates,sitemapIndex,sitemapXml} from './seo-xml.mjs';
import {catalogueRevision} from './catalogue-revision.mjs';
import {readCatalogueSnapshot,requireProductionCatalogue} from '../src/lib/public-catalogue-request.mjs';
import {writeCommercialPages} from './commercial-pages.mjs';

const frontend=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const output=path.resolve(frontend,'../dist');
const env={...loadEnv('production',frontend,''),...process.env};
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const template=await readFile(path.join(output,'index.html'),'utf8');
let rows=[];
if(env.VITE_LISTING_PUBLICATION_ENABLED==='true'){
  rows=await readCatalogueSnapshot(env.VITE_SUPABASE_URL,env.VITE_SUPABASE_PUBLISHABLE_KEY);
} else console.warn('Public catalogue disabled: generating language entry pages only.');
requireProductionCatalogue(env,rows);
await writeFile(path.join(output,'seo-catalogue-revision.json'),JSON.stringify({revision:catalogueRevision(rows),count:rows.length}));
// Use the same public location fields as the browser catalogue. A listing's
// title can be an address; its actual neighbourhood is stored separately.
// Only permanent public photo paths go into structured data; uploaded photos use expiring signed links.
function publicPhoto(row){const first=row.photo_paths?.[0];return row.property?.confidential!==true&&first&&isImportedPhotoPath(first)?first:undefined;}
const assetExists=asset=>access(path.join(output,asset.split('?')[0])).then(()=>true,()=>false);
const items=await Promise.all(rows.sort(compareNewest).map(async row=>{
  row={...row,property:publicListingCopy(row.property)};
  const photo=publicPhoto(row);
  const image=photo&&await assetExists(photo)?versionedListingPhoto(photo):undefined;
  const sources=image?cardPhotoSources(image,cardSizes):{};
  const thumbnail=sources.srcSet?.split(' ')[0];
  const coverSources=thumbnail&&await assetExists(thumbnail)?sources:{};
  const heroPhoto = image && homeHeroCover({reference:String(row.listing_number||row.id),image,photos:(row.photo_paths??[]).filter(isImportedPhotoPath).map(versionedListingPhoto)});
  const heroImage = heroPhoto && (heroPhoto===image || await assetExists(heroPhoto)) ? heroPhoto : image;
  const approvedPhotos=row.property.confidential===true||row.property.source?.placeholder===true?[]:[...new Set(row.photo_paths.filter(isImportedPhotoPath))];
  const galleryImages=(await Promise.all(approvedPhotos.map(async photo=>await assetExists(photo)?photo:null))).filter(Boolean);
  return {...row.property,id:row.id,district:row.property.title||row.property.district,neighbourhood:row.property.district,reference:String(row.listing_number||row.id),publishedAt:row.published_at,updatedAt:row.updated_at,image,galleryImages,galleryCount:new Set(row.photo_paths||[]).size,heroImage,coverSources,real:true,property:row.property};
}));
const cities=cityPages(items);
const resourceIndex=JSON.parse(await readFile(path.join(output,'ressources/index.json'),'utf8'));
const rentalCards=selectFeaturedRentals(items);
// Only published card fields. No storage credentials, signed photos, or private fields.
const rentFields=['id','reference','title','district','neighbourhood','city','postal','type','transaction','price','rentPrice','beds','baths','area','lotArea','parking','parkingSpaces','streetParking','mode','image','real'];
const rentalSeed=rentalCards.length&&rentalCards.every(item=>item.image&&!item.confidential&&!item.source?.placeholder&&['house','condo','plex'].includes(item.type))
  ? rentalCards.map(item=>({
    ...Object.fromEntries(rentFields.map(field=>[field,item[field]])),
    features:item.features?.filter(feature=>['Stationnement total','parkingDetail'].includes(feature.key)),
  }))
  : null;
const preparedRentals=new Map();
const taxPages=new Map();
const manifest=JSON.parse(await readFile(path.join(output,'.vite/manifest.json'),'utf8'));
function routePreloads(entry){
  const seen=new Set(),preloads=[];
  function visit(key){
    if(seen.has(key))return;
    seen.add(key);
    const chunk=manifest[key];
    if(!chunk)return;
    if(chunk.file&&!template.includes('/'+chunk.file))preloads.push('<link rel="modulepreload" crossorigin href="/'+escape(chunk.file)+'">');
    for(const dependency of chunk.imports??[])visit(dependency);
  }
  visit(entry);
  return preloads.join('');
}
const taxPreloads=routePreloads('src/welcome-tax.tsx');
const cataloguePreloads=routePreloads('src/listings.tsx');
const taxStyles=(manifest['src/welcome-tax.tsx']?.css||[]).map(css=>`<link rel="stylesheet" href="/${escape(css)}">`).join('');
if(!taxStyles)throw Error('Missing calculator styles');
const rentalPreloads=new Map();
let homeCardCss='';
{
  const renderer=await createServer({root:frontend,configFile:false,mode:'production',appType:'custom',plugins:[react()],server:{middlewareMode:true,watch:null,ws:false}});
  try {
    const {WelcomeTaxPage}=await renderer.ssrLoadModule('/src/welcome-tax.tsx');
    for(const lang of languages) taxPages.set(lang,renderToStaticMarkup(createElement(WelcomeTaxPage,{lang,hash:'#taxe-de-bienvenue'})));
  } finally {await renderer.close();}
}
if(rentalSeed){

  const homeStyles=new Set();
  const seen=new Set(['index.html']);
  function collectStyles(entry){
    if(seen.has(entry))return;
    seen.add(entry);
    const chunk=manifest[entry];
    chunk?.imports?.forEach(collectStyles);
    chunk?.css?.forEach(css=>homeStyles.add(css));
  }
  collectStyles('src/home-rentals-client.tsx');
  homeCardCss=[...homeStyles].map(css=>`<link rel="stylesheet" href="/${escape(css)}">`).join('');
  if(!homeCardCss)throw Error('Missing initial rental card styles');
  const renderer=await createServer({root:frontend,configFile:false,mode:'production',appType:'custom',plugins:[react()],server:{middlewareMode:true,watch:null,ws:false}});
  try {
    const {HomeRentals}=await renderer.ssrLoadModule('/src/home-rentals.tsx');
    for(const lang of languages){
      const html=renderToString(createElement(HomeRentals,{lang,items:rentalSeed,interactive:false}))
        .replace(/^<link rel="preload" as="image"[^>]+\/>/,tag=>{
          rentalPreloads.set(lang,tag.replace('/>',' media="(max-width: 600px)"/>'));
          return '';
        });
      preparedRentals.set(lang,`<div data-home-rentals>${html}</div>`);
    }
  } finally {await renderer.close();}
}
const paths=[];
const heading=(tag,value)=>`<${tag}>${escape(value)}</${tag}>`;
const link=(href,text)=>`<a href="${escape(href)}">${escape(text)}</a>`;
function cards(lang,type,values=items){return '<ul>'+values.filter(item=>!type||item.type===type).map(item=>{
  const title=propertyHeading(lang,item),summary=propertySummary(lang,item);
  return `<li>${link(propertyPath(lang,item.reference),title)}${summary!==title?heading('p',summary):''}</li>`;
}).join('')+'</ul>';}
function priceText(item,lang,rent=false){
  const value=rent?item.rentPrice:item.price;
  if(typeof value!=='number'||!Number.isFinite(value)||value<=0)return '';
  const monthly=rent||item.transaction==='rent';
  return new Intl.NumberFormat(lang==='zh'?'zh-CN':`${lang}-CA`,{style:'currency',currency:'CAD',maximumFractionDigits:0}).format(value)
    +(monthly?{en:'/month',fr:'/mois',zh:'/月'}[lang]:'');
}
function propertyPreview(item,lang,title){
  const suppliedIllustration=listingIllustration(item);
  if(suppliedIllustration)return `<figure class="static-property-media property-media-illustration"><img src="${escape(suppliedIllustration)}" alt="${escape(listingIllustrationLabel[lang])}" width="1200" height="800" /><figcaption>${escape(listingPhotoWithheld[lang])}</figcaption></figure>`;
  if(item.confidential)return `<p class="static-property-withheld">${escape(commercialIntakeCopy[lang].withheld)}</p>`;
  // Use only reviewed, permanent images already included in the public build.
  if(!item.image)return '';
  const illustration=listingCardMedia(item)==='illustration';
  const sizes=galleryPhotoSizes(item.galleryCount);
  const {srcSet}=item.coverSources;
  const {width,height}=listingPhotoDimensions(item.image);
  return `<figure class="static-property-media${illustration?' property-media-illustration':''}"><img src="${escape(item.image)}"${srcSet?` srcset="${escape(srcSet)}" sizes="${escape(sizes)}"`:''}${width&&height?` width="${width}" height="${height}"`:''} alt="${escape(illustration?listingIllustrationLabel[lang]:title)}" loading="eager" fetchpriority="high" decoding="sync" />${illustration?`<figcaption>${escape(listingPhotoWithheld[lang])}</figcaption>`:''}</figure>`;
}

function propertySpecsMarkup(groups,lang){
  return groups.map(group=>{
    const rows=group.id==='rooms'?group.entries.flatMap(feature=>roomDimensions(feature.value[lang])):[];
    const entries=group.id==='rooms'?group.entries.filter(feature=>!roomDimensions(feature.value[lang]).length):group.entries;
    const room={fr:'Pièce',en:'Room',zh:'房间'}[lang], dimensions={fr:'Dimensions',en:'Dimensions',zh:'尺寸'}[lang];
    return `<section class="detail-section property-specification">${heading('h2',group.title)}${rows.length?`<table><thead><tr><th scope="col">${room}</th><th scope="col">${dimensions}</th></tr></thead><tbody>${rows.map(row=>`<tr><th scope="row">${escape(row.room)}</th><td>${escape(row.dimensions)}</td></tr>`).join('')}</tbody></table>`:''}${entries.length?`<dl class="detail-facts">${entries.map(feature=>`<div>${heading('dt',feature.label[lang])}${heading('dd',feature.value[lang])}</div>`).join('')}</dl>`:''}</section>`;
  }).join('');
}
function previewCover(item,{lazy=false,priority=false,sizes=cardSizes,alt=''}={}){
  const image=listingIllustration(item)??item.image;
  if(!image)return '';
  const srcSet=image===item.image?item.coverSources.srcSet:cardPhotoSources(image,sizes).srcSet;
  const dimensions=listingPhotoDimensions(image);
  return `<img src="${escape(image)}"${srcSet?` srcset="${escape(srcSet)}" sizes="${escape(sizes)}"`:''}${dimensions.width&&dimensions.height?` width="${dimensions.width}" height="${dimensions.height}"`:''}${lazy?' loading="lazy"':' loading="eager"'}${priority?' fetchpriority="high" decoding="sync"':lazy?' fetchpriority="low" decoding="async"':''} alt="${escape(alt)}" />`;
}
function previewCards(lang,values,transaction,deferSecondary=false){
  if(!values.length)return heading('p',publicationCopy[lang].noPublic);
  return `<ul class="static-listing-grid">${values.map((entry,index)=>{
    const card=listingCardContent(entry,lang,transaction==='rent');
    const media=listingCardMedia(entry);
    const cover=media==='photo'||media==='illustration'
      ? previewCover(entry,{lazy:deferSecondary?!(transaction==='rent'&&index===0):index!==0,priority:index===0&&(!deferSecondary||transaction==='rent'),alt:media==='illustration'?card.disclosure:''})
      : `<div class="static-listing-placeholder">${escape(card.disclosure)}</div>`;
    const badges=(card.title!==card.type?heading('span',card.type):'')+heading('span',card.transaction);
    const price=`<p class="static-listing-price"><b>${escape(card.price)}</b>${card.suffix?heading('small',card.suffix):''}</p>`;
    const facts=card.facts.length?`<ul class="static-listing-facts">${card.facts.map(fact=>heading('li',fact.text)).join('')}</ul>`:'';
    return `<li class="static-listing-card"><a href="${escape(propertyPath(lang,entry.reference)+(transaction==='rent'?'?transaction=rent':''))}"><div class="static-listing-cover">${cover}<div class="static-listing-badges">${badges}</div></div><div class="static-listing-card-body">${price}${heading('strong',card.title)}${card.city?heading('small',[card.city,card.postal].filter(Boolean).join(' · ')):''}${facts}</div></a></li>`;
  }).join('')}</ul>`;
}
function homePreview(lang,articles){
  const c=listingsCopy[lang];
  const rentalCopy=homeRentalCopy[lang];
  const rentalHref=catalogueHref(lang,'transaction=rent');
  const saleHref=catalogueHref(lang,'transaction=sale');
  const [cover]=selectHomeHeroListings(items);
  const card=cover?listingCardContent(cover,lang,isRental(cover)):null;
  const heroSources=cover?.heroImage===cover?.image
    ? cover?.coverSources.srcSet
    : cover?.heroImage && homeBackdropSources(cover.heroImage).srcSet;
  const backdrop=cover&&card
    ? `<div class="home-listing-backdrop static-home-mosaic"><div class="home-listing-frame"><a class="home-listing-photo" href="${escape(propertyPath(lang,cover.reference)+(isRental(cover)?'?transaction=rent':''))}" aria-label="${escape(propertyHeading(lang,cover)+' · '+cover.city+' · '+card.price+(card.suffix?' '+card.suffix:''))}"><picture><source media="${desktopHomePhotoMedia}" srcset="${escape(heroSources||cover.heroImage)}"${heroSources?` sizes="${homePhotoSizes}"`:''}/><img class="home-listing-image" alt="" fetchpriority="high" /></picture><span class="home-listing-caption">${heading('span',cover.city)}${heading('strong',card.price+(card.suffix?' '+card.suffix:''))}</span></a></div></div>`
    : '';
  const hero=`<section class="search-home"><div class="home-lifestyle-bar"><div class="home-lifestyle-inner"><div class="home-market-copy">${heading('h1',homeLifestyleTitle[lang])}<p class="home-market-intro">${escape(homeSearchIntro[lang])}</p><a class="home-lifestyle-browse" href="${escape(cataloguePath(lang))}">${escape(c.viewAll)}</a><a class="home-sale-shortcut" href="${escape(saleHref)}">${escape(homeSaleBrowseLabel[lang])}</a>${renderToStaticMarkup(createElement(SpecializedLinks,{lang}))}</div><div class="home-search-top">${backdrop}</div></div></div></section>`;
  const rentals=preparedRentals.get(lang)??`<section id="locations" class="static-home-featured static-catalogue featured-rentals"><div class="static-listing-section-heading">${heading('h2',rentalCopy.title)}${link(rentalHref,rentalCopy.browse)}</div>${rentalCards.length?previewCards(lang,rentalCards,'rent',true):heading('p',rentalCopy.empty)}</section>`;
  const featured=`<section id="proprietes" class="static-home-featured static-catalogue"><div class="static-listing-section-heading">${heading('h2',homeSaleTitle[lang])}${link(saleHref,c.viewAll)}</div>${previewCards(lang,selectHomeLatestListings(items.filter(item=>item.transaction!=='rent')),undefined,true)}</section>`;
  const guide=renderToStaticMarkup(createElement(HomeEditorial,{lang,articles}));
  const announcement=renderToStaticMarkup(createElement(HomeOfferAnnouncement,{lang}));
  return announcement+hero+`<div class="static-home-listings">${rentals+featured}</div>`+renderToStaticMarkup(createElement(HomePropertyCollections,{lang}))+guide;
}
function cataloguePreview(lang,values,headingHtml,extraHtml){
  const c=listingsCopy[lang];
  const pending=`<div class="static-filter-pending"><div class="static-listing-section-heading"><p role="status">${escape(publicationCopy[lang].loading)}</p>${link(cataloguePath(lang),c.all)}</div><div class="static-listing-grid" aria-hidden="true"><span></span><span></span><span></span></div></div>`;
  return `<div class="static-catalogue-content"><div class="static-catalogue-heading">${headingHtml}</div>${extraHtml}<div class="static-catalogue-results">${previewCards(lang,values)}</div>${pending}</div>`;
}
// A query can change matching results or order. Wait for the actual filtered list instead of flashing the default snapshot.
const catalogueFilterMarker=`<script>if((${hasSearchFilters.toString()})(new URLSearchParams(location.search)))document.documentElement.dataset.staticCatalogueFiltered="";</script>`;
const footerCities=cities.slice(0,3).map(({slug,name})=>({slug,name}));
const footerMarkup=(lang,languageLinks)=>renderToStaticMarkup(createElement(SiteFooter,{lang,cities:footerCities,languageLinks}));
function navMarkup(lang,route){
  const navigationCopy={en:['Buy','Sell','About','Resources','My account'],fr:['Acheter','Vendre','À propos','Ressources','Mon compte'],zh:['买房','卖房','关于我们','资源','用户中心']}[lang];
  return `<div class="static-public-languages">${link(homePath(lang)+'#login',navigationCopy[4])}${['fr','en','zh'].map(l=>`<a href="${escape(route(l))}" lang="${l}"${l===lang?' aria-current="page"':''}>${l==='zh'?'中文':l.toUpperCase()}</a>`).join('')}</div><nav>${link(homePath(lang),'Maison à vendre Québec')}<div class="static-public-primary">${link(catalogueHref(lang,'transaction=rent'),homeRentalCopy[lang].navigation)+link(catalogueHref(lang,'transaction=sale'),navigationCopy[0])}${link(homePath(lang)+'#publier',navigationCopy[1])}${`<details class="static-resources-menu"><summary>${navigationCopy[3]}</summary><div class="static-resources-links">${link(homePath(lang)+(lang==='fr'?'ressources/':'resources/'),{fr:"Articles et guides",en:"Articles and guides",zh:"文章与指南"}[lang])}${link(faqPath(lang),faqLabel[lang])}${link(welcomeTaxPath(lang),welcomeTaxSeo[lang].heading)}</div></details>`}</div></nav>`;
}
async function generate(lang,kind,item,type,city){
  const route=l=>kind==='welcome-tax'?welcomeTaxPath(l):kind==='city'?cityPath(l,city.slug):kind==='property'?propertyPath(l,item.reference):kind==='catalogue'?type?categoryPath(l,type):cataloguePath(l):homePath(l);
  const meta=kind==='welcome-tax'?welcomeTaxSeo[lang]:kind==='city'?cityPageSeo(lang,city):pageSeo(lang,kind,item,type);
  const propertyImage=kind==='property'&&listingCardMedia(item)==='photo'?item.image:undefined;
  const jsonLd=structuredDataTags(structuredData(lang,kind==='welcome-tax'?{kind}:kind==='city'?{kind,city}:kind==='property'?{kind,item:{...item,image:propertyImage}}:kind==='catalogue'?{kind,type}:{kind:'home'}),route(lang));
  const sharePath=kind==='property'?propertyShareImage(lang,item.reference):'';
  const shared=sharePath&&await access(path.join(output,sharePath)).then(()=>true,()=>false)?{path:sharePath,alt:propertyHeading(lang,item)}:undefined;
  const social=pageSocialMetadata(lang,origin+route(lang),meta,shared);
  const socialTags=Object.entries(social).flatMap(([attribute,fields])=>Object.entries(fields).map(([name,content])=>`<meta ${attribute}="${name}" content="${escape(content)}" />`)).join('\n');
  const localizedPaths=Object.fromEntries([...languages.map(l=>[l,route(l)]),['x-default',route('fr')]]);
  const alternates=htmlAlternates(localizedPaths);
  const isCatalogue=kind==='catalogue'||kind==='city';
  const isProperty=kind==='property';
  const previewKind=isCatalogue?'catalogue':isProperty?'property':kind==='home'?'home':'';
  let body;
  const homeArticles=[];
  if(kind==='home'){
    for(const article of selectHomeResources(resourceIndex,lang)){
      if(await assetExists(article.image)&&await assetExists(article.href+'index.html'))homeArticles.push(article);
      if(homeArticles.length===3)break;
    }
    body=homePreview(lang,homeArticles);
  }
  else if(kind==='welcome-tax') body=taxPages.get(lang);
  else if(kind==='catalogue') {
    const guide=categoryCopy(lang,type);
    const extra='';
    body=cataloguePreview(lang,items.filter(entry=>!type||entry.type===type),heading('h1',guide?.title||seoCopy[lang].catalogue)+heading('p',guide?.description||seoCopy[lang].description),extra);
    if(guide)body+=heading('h2',type==='hotel-motel'?hotelAcquisitionCopy[lang].guideTitle:{en:'Prepare your purchase',fr:'Préparer votre achat',zh:'购前准备'}[lang])+heading('p',guide.intro)+guide.questions.map(([q,a])=>`<details><summary>${escape(q)}</summary>${heading('p',a)}</details>`).join('');
    if(type!=='hotel-motel')body+=link(homePath(lang)+'#acheter',{en:'Tell us about your search',fr:'Préciser ma recherche',zh:'填写购买需求'}[lang]);
  }
  else if(kind==='city') {
    const guide=cityCopy(lang,city);
    body=cataloguePreview(lang,items.filter(entry=>citySlug(entry.city)===city.slug),heading('h1',guide.title)+heading('p',guide.description),'')+link(homePath(lang)+'#acheter',{en:'Tell us about your search',fr:'Préciser ma recherche',zh:'填写购买需求'}[lang]);
  }
  else {
    const p=item.property;
    const title=propertyHeading(lang,item);
    const price=priceText(item,lang)||(item.confidential?propertyActionCopy[lang].confidentialPrice:'');
    const deal=commercialSummaryRows(item,lang);
    const category=categories.includes(item.type)?categoryCopy(lang,item.type):undefined;
    const features=detailFeatures(p.features,lang,{hasParking:item.parking!=null||!!item.parkingSpaces,hasLot:!!item.lotArea});
    const groups=propertyFeatureGroups(features,lang);
    const highlights=propertyHighlights(features,lang);
    const facts=listingCardContent(item,lang).facts;
    const total=item.type==='hotel-motel'?null:roomCount(p.features,lang);
    const viewLink=placement=>`<a class="static-property-viewing" href="${escape(propertyEnquiryHref(item.reference,'viewing',placement,item.transaction==='rent'))}">${escape(viewingLabel(lang,item.type))}</a>`;
    const final=propertyActionCopy[lang];
    const breadcrumb=`<nav aria-label="${{en:'Breadcrumb',fr:'Fil d’Ariane',zh:'位置导航'}[lang]}">${link(cataloguePath(lang),seoCopy[lang].catalogue)}${category?' · '+link(categoryPath(lang,item.type),category.title):''}</nav>`;
    body=breadcrumb+propertyPreview(item,lang,title)+`<div class="static-property-heading"><div>${heading('h1',title)}${heading('p',`${item.city}, Québec · ${item.reference}`)}</div>${price?`<strong class="static-property-price">${escape(price)}</strong>`:''}</div>`+
      (item.transaction==='sale-rent'&&priceText(item,lang,true)?heading('p',`${{en:'Also for rent',fr:'Également à louer',zh:'也可出租'}[lang]} : ${priceText(item,lang,true)}`):'')+
      viewLink('top')+
      (facts.length||total?`<ul class="static-property-facts">${facts.map(fact=>heading('li',fact.text)).join('')}${total?heading('li',`${total} ${{en:'rooms',fr:'pièces',zh:'间房'}[lang]}`):''}</ul>`:'')+
      (highlights.length?`<section class="property-highlights">${heading('h2',{fr:'Ce qui distingue cette propriété',en:'What makes this property special',zh:'房源亮点'}[lang])}<ul>${highlights.map(highlight=>`<li>${heading('strong',highlight.title)} ${escape(highlight.detail)}</li>`).join('')}</ul></section>`:'')+
      `<section class="listing-overview">${heading('h2',overviewTitle[lang])}${renderToStaticMarkup(createElement(DescriptionLayout,{lang,text:item.descriptionTranslations?.[lang]||item.description||propertyOverview(lang,item)[0]}))}</section>`+
      (deal.length?heading('h2',commercialSummaryCopy[lang].title)+'<dl>'+deal.map(([label,value])=>heading('dt',label)+heading('dd',value)).join('')+'</dl>':'');
    const media=!item.confidential&&virtualTour(p.virtualTourUrl);
    if(media)body+=`<section class="static-property-video">${heading('h2',media.provider==='YouTube'?{en:'Property video',fr:'Vidéo de la propriété',zh:'房屋视频'}[lang]:{en:'360° virtual tour',fr:'Visite virtuelle 360°',zh:'360° 实景看房'}[lang])}<a href="${escape(media.url)}" target="_blank" rel="noopener noreferrer">${escape(media.provider==='YouTube'?{en:'Watch on YouTube',fr:'Voir sur YouTube',zh:'在 YouTube 观看'}[lang]:{en:'Open the tour',fr:'Ouvrir la visite',zh:'打开实景看房'}[lang])}</a></section>`;
    body+=propertySpecsMarkup(groups,lang)+
      `<section class="property-document-request">${heading('h2',propertyDetailCopy[lang].documents)}${heading('p',propertyDetailCopy[lang].intro)}${link(homePath(lang)+'#acheter?listing='+encodeURIComponent(item.reference)+'&intent=documents',propertyDetailCopy[lang].documents)}</section>`;
    const related=relatedListings(item,items);
    if(related.length)body+=`<section class="detail-related" data-count="${related.length}">${heading('h2',{en:'Keep exploring',fr:'Continuez à explorer',zh:'继续浏览'}[lang])}${previewCards(lang,related,undefined,true)}</section>`;
    body+=`<section class="static-property-final">${heading('h2',final.final)}${heading('p',final.finalDetail)}${viewLink('final')}</section>`;
  }
  const nav=navMarkup(lang,route);
  const languageLinks=Object.fromEntries(languages.map(language=>[language,route(language)]));
  const footer=footerMarkup(lang,languageLinks);
  const homeSeed=kind==='home'?`<script type="application/json" id="home-editorial-seed">${JSON.stringify({lang,articles:homeArticles,cities:footerCities}).replaceAll('<','\\u003c')}</script>`:'';
  const rentSeed=kind==='home'&&rentalSeed?homeCardCss+`<script type="application/json" id="home-rentals-seed">${JSON.stringify(rentalSeed).replaceAll('<','\\u003c')}</script>`:'';
  const html=template.replace(/<html lang="[^"]*"/,'<html lang="'+(lang==='zh'?'zh-Hans':lang)+'"')
    .replace(/(<meta\s+charset=[^>]+>)/i,(_,charset)=>charset+(kind==='home'?rentalPreloads.get(lang)||'':kind==='welcome-tax'?taxStyles+taxPreloads:isProperty||isCatalogue?cataloguePreloads:''))
    .replace(/<title>[\s\S]*?<\/title>/,`<title>${escape(meta.title)}</title>`)
    .replace(/<meta\s+name="description"[\s\S]*?\/>/,`<meta name="description" content="${escape(meta.description)}" />`)
    .replace(/<link rel="canonical"[^>]*>/,`<link rel="canonical" href="${origin}${route(lang)}" />\n<meta name="robots" content="index,follow" />\n${alternates}`)
    .replace('</head>',()=>`${socialTags}\n${jsonLd}\n${homeSeed}${rentSeed}${isCatalogue?catalogueFilterMarker:''}</head>`)
    .replace('<div id="root"></div>',()=>`<div id="root"><header class="static-page static-public-header">${nav}</header><main class="static-page${previewKind?` static-${previewKind}`:''}${kind==='home'&&rentalSeed?' marketplace-page':''}">${isProperty?`<div class="static-property-content">${body}</div>`:body}</main>${footer}</div>`);
  const file=path.join(output,route(lang),'index.html');await mkdir(path.dirname(file),{recursive:true});await writeFile(file,html);
  paths.push({path:route(lang),alternates:localizedPaths,...(isProperty?{lastmod:new Date(item.updatedAt).toISOString(),images:propertyImage?item.galleryImages:[]}:{} )});
  if(lang==='fr'&&kind==='home')await writeFile(path.join(output,'index.html'),html);
}
for(const lang of languages){await generate(lang,'home');await generate(lang,'welcome-tax');await generate(lang,'catalogue');for(const type of categories)await generate(lang,'catalogue',undefined,type);for(const city of cities)await generate(lang,'city',undefined,undefined,city);for(const item of items)await generate(lang,'property',item);}
await writeFile(path.join(output,'sitemap.xml'),sitemapXml(paths));
const commercial=await writeCommercialPages({output,template,items,resources:resourceIndex,existingPaths:paths.map(entry=>entry.path),
  navMarkup,footerMarkup,previewCards,toolMetricsScript:manifest['src/commercial-tool-metrics.ts']?.file});
await writeFile(path.join(output,'sitemap-index.xml'),sitemapIndex(['/sitemap.xml','/resources-sitemap.xml','/commercial-sitemap.xml']));
const trainingRules=env.SEO_ALLOW_GPTBOT==='true'?'':'\nUser-agent: GPTBot\nDisallow: /\n';
await writeFile(path.join(output,'robots.txt'),`User-agent: *\nAllow: /\n${trainingRules}\nSitemap: ${origin}/sitemap-index.xml\n`);
const errorStyles=(template.match(/<link\b[^>]*rel="stylesheet"[^>]*>/g)??[]).join('');
const errorFooter=renderToStaticMarkup(createElement(SiteFooter,{
  lang:'fr',cities:cities.slice(0,3).map(({slug,name})=>({slug,name})),
}));
await writeFile(path.join(output,'404.html'),`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>Page introuvable | Maison à vendre QC</title>${errorStyles}</head><body><div id="root"><main class="public-error-content"><h1>Page introuvable / Page not found / 页面不存在</h1>${link('/fr/','Accueil')} · ${link('/en/','Home')} · ${link('/zh/','首页')}</main>${errorFooter}</div></body></html>`);
console.log(`SEO: ${paths.length} core URLs (${items.length} published properties and ${cities.length} city pages in 3 languages), ${commercial.length} eligible new commercial URLs.`);
