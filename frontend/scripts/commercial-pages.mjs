import {mkdir,writeFile} from 'node:fs/promises';
import {join,dirname} from 'node:path';
import {commercialSources} from '../src/commercial-content-types.ts';
import {commercialHubPath} from '../src/commercial-routes.ts';
import {languageTag,seoLanguages} from '../src/lib/seo-policy.mjs';
import {categories,categoryCopy,categoryPath,cataloguePath,homePath,origin,pageSocialMetadata,propertyPath,structuredData,structuredDataTags} from '../src/seo.ts';
import {resourceArticlePath,sellerGuidePath} from '../src/resource-articles.ts';
import {freeListingCopy} from '../src/free-listing-copy.ts';
import {htmlAlternates,sitemapXml} from './seo-xml.mjs';
import {commercialPlan} from './commercial-plan.mjs';

const esc=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const anchor=(href,label)=>`<a href="${esc(href)}">${esc(label)}</a>`;
const list=links=>'<ul>'+links.map(link=>'<li>'+link+'</li>').join('')+'</ul>';
const commercialHubGroups = [
  {sectors:['hotel-motel'],category:'hotel-motel',label:{en:'Hotels and motels',fr:'Hôtels et motels',zh:'酒店与汽车旅馆'}},
  {sectors:['restaurant'],label:{en:'Restaurants',fr:'Restaurants',zh:'餐饮业'}},
  {sectors:['daycare'],category:'daycare',label:{en:'Daycares',fr:'Garderies',zh:'托儿机构'}},
  {sectors:['business','commercial','plex','land'],category:'business',label:{en:'Businesses and commercial properties',fr:'Entreprises et immeubles commerciaux',zh:'企业与商业物业'}},
];

function relatedHubSections(related,language){
  return commercialHubGroups.map(group=>{
    const links=related.filter(entry=>group.sectors.includes(entry.page.sector))
      .map(entry=>anchor(entry.alternates[language],entry.page.editions[language].title));
    if(group.category)links.unshift(anchor(categoryPath(language,group.category),categoryCopy(language,group.category).title));
    return links.length?'<section class="commercial-related"><h2>'+esc(group.label[language])+'</h2>'+list(links)+'</section>':'';
  }).join('');
}

const sourceTitles={
  diligence:{en:'BDC business due diligence guide',fr:'BDC, la vérification diligente',zh:'加拿大商业发展银行：企业尽调指南'},
  purchase:{en:'BDC business purchase guide',fr:'BDC, les étapes d’un achat d’entreprise',zh:'加拿大商业发展银行：购买企业指南'},
  lodging:{en:'Québec tourist accommodation registration',fr:'Québec, enregistrement d’un hébergement touristique',zh:'魁北克政府：旅游住宿登记'},
  food:{en:'Québec food and restaurant permits',fr:'Québec, permis de restauration et d’alimentation',zh:'魁北克政府：餐饮及食品许可'},
  foodMetrics:{en:'Statistics Canada food-service operating statistics',fr:'Statistique Canada, résultats d’exploitation en restauration',zh:'加拿大统计局：餐饮业经营统计'},
  childcare:{en:'Québec educational childcare information',fr:'Québec, services de garde éducatifs à l’enfance',zh:'魁北克政府：教育托儿服务'},
  childcareTypes:{en:'Québec childcare establishment types',fr:'Québec, types de services de garde',zh:'魁北克政府：托儿服务类型'},
  lodgingMetrics:{en:'CoStar and STR lodging metric definitions',fr:'CoStar et STR, définitions des indicateurs hôteliers',zh:'CoStar 与 STR：酒店指标定义'},
  laurentides:{en:'Québec profile of the Laurentians region',fr:'Québec, portrait de la région des Laurentides',zh:'魁北克政府：劳伦琴行政区概况'},
  zoning:{en:'Québec municipal planning reference',fr:'Québec, guide municipal sur les usages conditionnels',zh:'魁北克政府：市镇规划及有条件使用参考'},
};
const copy={
  en:{home:'Home',breadcrumb:'Breadcrumb',skip:'Skip to content',other:'Explore related topics',guides:'Further reading',sources:'Sources',inventory:'Current listings',empty:'This collection currently has too few matching listings for a reliable comparison. You can browse the broader catalogue or share your criteria.',buy:'Share my acquisition criteria',browse:'Browse the property catalogue',sell:'Prepare my listing',terms:'Offer terms',checklist:'Listing preparation checklist',print:'To save or print this checklist, use your browser’s Print command.',revenue:'Operating revenue (CAD)',expenses:'Operating expenses (CAD)',calculate:'Calculate margin',profit:'Operating profit',margin:'Operating margin',invalid:'Enter valid amounts. Revenue must be greater than zero and expenses cannot be negative.'},
  fr:{home:'Accueil',breadcrumb:'Fil d’Ariane',skip:'Aller au contenu',other:'Explorer les sujets connexes',guides:'Pour aller plus loin',sources:'Sources',inventory:'Annonces actuelles',empty:'Cette sélection compte actuellement trop peu d’annonces pour une comparaison fiable. Vous pouvez consulter le catalogue ou nous transmettre vos critères.',buy:'Soumettre mes critères d’acquisition',browse:'Consulter le catalogue immobilier',sell:'Préparer mon annonce',terms:'Conditions de l’offre',checklist:'Liste de préparation d’une annonce',print:'Pour enregistrer ou imprimer cette liste, utilisez la commande Imprimer de votre navigateur.',revenue:'Produits d’exploitation ($ CA)',expenses:'Charges d’exploitation ($ CA)',calculate:'Calculer la marge',profit:'Résultat d’exploitation',margin:'Marge d’exploitation',invalid:'Saisissez des montants valides. Les produits doivent être supérieurs à zéro et les charges ne peuvent être négatives.'},
  zh:{home:'首页',breadcrumb:'位置导航',skip:'跳至内容',other:'相关主题',guides:'延伸阅读',sources:'资料来源',inventory:'当前房源',empty:'目前符合条件的房源过少，难以进行可靠比较。您可以查看更广泛的房源目录，或提交收购条件。',buy:'提交我的收购条件',browse:'浏览房源目录',sell:'准备发布我的房源',terms:'优惠条款',checklist:'挂牌准备清单',print:'如需保存或打印这份清单，请使用浏览器的打印功能。',revenue:'营业收入（加元）',expenses:'营业支出（加元）',calculate:'计算利润率',profit:'营业利润',margin:'营业利润率',invalid:'请输入有效金额。营业收入须大于零，营业支出不得为负数。'},
};

const hotelLabels={
  en:{available:'Available room-nights',sold:'Room-nights sold',revenue:'Room revenue (CAD)',calculate:'Calculate room metrics',occupancy:'Occupancy',adr:'Average daily rate',revpar:'Revenue per available room',invalid:'Enter matching figures. Sold room-nights cannot exceed available room-nights. If none sold, enter zero revenue.'},
  fr:{available:'Nuitées disponibles',sold:'Nuitées vendues',revenue:'Revenus de chambres ($ CA)',calculate:'Calculer les indicateurs',occupancy:'Taux d’occupation',adr:'Tarif journalier moyen',revpar:'Revenu par chambre disponible',invalid:'Saisissez des chiffres cohérents. Les nuitées vendues ne peuvent dépasser les nuitées disponibles. Sans nuitées vendues, entrez zéro revenu.'},
  zh:{available:'可售间夜',sold:'售出间夜',revenue:'客房收入（加元）',calculate:'计算客房指标',occupancy:'入住率',adr:'平均房价',revpar:'每间可售房收入',invalid:'请输入同一期间的数据。售出间夜不得超过可售间夜。没有售出间夜时，客房收入填零。'},
};

function calculator(language,id){
  const t=copy[language];
  const input=(key,label,min=0,whole=false)=>`<label>${esc(label)}<input name="${key}" type="number" inputmode="${whole?'numeric':'decimal'}" min="${min}" step="${whole?1:'0.01'}" required></label>`;
  const hotel=hotelLabels[language];
  const tool=id==='hotel-occupancy-tool'?'hotel':'restaurant';
  const labels=tool==='hotel'?hotel:t;
  const fields=tool==='hotel'
    ? input('available',hotel.available,1,true)+input('sold',hotel.sold,0,true)+input('revenue',hotel.revenue)
    : input('revenue',t.revenue,0.01)+input('expenses',t.expenses);
  const results=tool==='hotel'?`data-occupancy="${esc(hotel.occupancy)}" data-adr="${esc(hotel.adr)}" data-revpar="${esc(hotel.revpar)}"`
    : `data-profit="${esc(t.profit)}" data-margin="${esc(t.margin)}"`;
  return `<form class="commercial-margin" data-commercial-tool="${tool}" ${results} data-invalid="${esc(labels.invalid)}">${fields}
    <button class="home-editorial-action is-solid" type="submit" disabled>${esc(labels.calculate)}</button>
    <output aria-live="polite"></output></form>`;
}

function collectionSchema({language,path,edition,crumbs,page,children,listings}){
  const url=origin+path;
  const website=origin+'/#website', organization=origin+'/#organization';
  const base={'@context':'https://schema.org','@id':url+'#page',url,name:edition.title,inLanguage:languageTag(language),description:edition.intro,
    isPartOf:{'@id':website},publisher:{'@id':organization}};
  const results=page.kind==='collection'?listings:page.kind==='hub'?children:[];
  const breadcrumb=structuredData(language,{kind:'commercial',crumbs})[0];
  if(page.kind==='guide'||page.kind==='seller')return [breadcrumb,{...base,'@type':'Article',headline:edition.title,
    dateModified:page.updated,mainEntityOfPage:url,citation:page.sources.map(id=>commercialSources[id])}];
  return [breadcrumb,{...base,'@type':page.kind==='tool'?'WebPage':'CollectionPage',
    ...(results.length?{mainEntity:{'@type':'ItemList',numberOfItems:results.length,itemListElement:results.map((entry,index)=>({
      '@type':'ListItem',position:index+1,url:origin+entry,
    }))}}:{})}];
}

export async function writeCommercialPages({output,template,items,resources,existingPaths,navMarkup,footerMarkup,previewCards,pages,toolMetricsScript,reportFile=process.env.SEO_COMMERCIAL_REPORT}){
  const plan=commercialPlan(items,resources,pages,{existingPaths});
  const cleanTemplate=template.replace(/<script\b[^>]*type="module"[^>]*>[\s\S]*?<\/script>/g,'')
    .replace(/<link\b[^>]*rel="modulepreload"[^>]*>/g,'')
    .replace(/<link\b[^>]*rel="preconnect"[^>]*>/g,'');
  const published=[];
  const report=[];
  const resourceIndex=new Map(resources.map(resource=>[resource.slug,resource]));
  for(const {page,alternates,selection,indexable} of plan.values()){
    for(const language of seoLanguages){
      const t=copy[language], edition=page.editions[language], path=alternates[language];
      const related=page.related.map(id=>plan.get(id)).filter(entry=>entry.indexable);
      const buyerType=page.enquiry;
      const buyer=homePath(language)+'#acheter'+(buyerType?`?propertyType=${buyerType}&intent=commercial-acquisition`:'');
      const seller=homePath(language)+'#publier';
      const crumbs=[[t.home,homePath(language)],...(page.kind==='hub'?[]:[[plan.get('commercial-hub').page.editions[language].title,commercialHubPath(language)]]),[edition.title,path]];
      const cta=page.kind==='seller'?seller:buyer, ctaLabel=page.kind==='seller'?t.sell:t.buy;
      const active=selection?.slice(0,18)??[];
      const sections=edition.sections.map(([title,body,checks])=>`<section><h2>${esc(title)}</h2><p>${esc(body)}</p>${checks?list(checks.map(esc)):''}</section>`).join('');
      const resourcesBlock=page.resources?.length?`<section><h2>${esc(t.guides)}</h2>${list(page.resources.map(slug=>anchor(resourceArticlePath(slug,language),resourceIndex.get(slug).editions[language].title)))}</section>`:'';
      const relatedLinks=related.map(entry=>anchor(entry.alternates[language],entry.page.editions[language].title));
      const category=page.existingCategory&&categories.includes(page.existingCategory)?anchor(categoryPath(language,page.existingCategory),categoryCopy(language,page.existingCategory).title):'';
      if(category)relatedLinks.unshift(category);
      const relatedBlock=page.kind==='hub'?relatedHubSections(related,language):relatedLinks.length?'<section class="commercial-related"><h2>'+esc(t.other)+'</h2>'+list(relatedLinks)+'</section>':'';
      const offer=freeListingCopy[language];
      const disclosure=page.kind==='seller'?`<div class="commercial-offer"><p>${esc(offer.bannerText)} ${esc(offer.bannerReminder)}</p>${anchor(homePath(language)+'#terms',t.terms)} · ${anchor(sellerGuidePath(language),t.checklist)}</div>`:'';
      const body=`<main id="commercial-content" class="static-page commercial-page"><nav class="commercial-breadcrumb" aria-label="${esc(t.breadcrumb)}">${crumbs.slice(0,-1).map(([name,href])=>anchor(href,name)).join(' / ')} / <span aria-current="page">${esc(edition.title)}</span></nav>
        <article class="resource-story"><header><h1>${esc(edition.title)}</h1><p>${esc(edition.intro)}</p>
        <a class="home-editorial-action is-solid" href="${esc(cta)}">${esc(ctaLabel)}</a></header>
        ${disclosure}${selection?`<section class="commercial-inventory"><h2>${esc(t.inventory)}</h2>${indexable?previewCards(language,active,'sale'):('<p>'+esc(t.empty)+'</p>'+anchor(cataloguePath(language),t.browse))}</section>`:''}
        ${page.kind==='tool'?calculator(language,page.id):''}${sections}
        ${edition.sections.some(section=>section[2])?`<p class="commercial-print-note">${esc(t.print)}</p>`:''}
        ${relatedBlock}
        ${resourcesBlock}<section><h2>${esc(t.sources)}</h2>${list(page.sources.map(source=>anchor(commercialSources[source],sourceTitles[source][language])))}</section>
        </article></main>`;
      const meta={title:edition.title+' | Maison à vendre QC',description:edition.intro};
      const socialMetadata=pageSocialMetadata(language,origin+path,meta);
      if(page.kind==='guide'||page.kind==='seller')socialMetadata.property['og:type']='article';
      const social=Object.entries(socialMetadata).flatMap(([field,values])=>
        Object.entries(values).map(([name,value])=>`<meta ${field}="${name}" content="${esc(value)}">`)).join('\n');
      const schema=indexable?structuredDataTags(collectionSchema({language,path,edition,crumbs,page,
        children:related.map(entry=>entry.alternates[language]),listings:active.map(item=>propertyPath(language,item.reference))}),path):'';
      const html=cleanTemplate
        .replace(/<html lang="[^"]*"/,`<html lang="${language==='zh'?'zh-Hans':language}"`)
        .replace(/<title>[\s\S]*?<\/title>/,`<title>${esc(meta.title)}</title>`)
        .replace(/<meta\s+name="description"[\s\S]*?\/>/,`<meta name="description" content="${esc(meta.description)}">`)
        .replace(/<link rel="canonical"[^>]*>/,`<link rel="canonical" href="${origin+path}">\n<meta name="robots" content="${indexable?'index,follow':'noindex,follow'}">\n${indexable?htmlAlternates(alternates):`<meta name="commercial-index-status" content="${page.review==='editorial-ready'?'inventory-below-threshold':'editorial-review'}">`}`)
        .replace('</head>',()=>social+'\n'+schema+'\n<link rel="stylesheet" href="/commercial-page.css">'+(page.kind==='tool'?'<script type="module" src="/commercial-calculators.mjs"></script>'+ (toolMetricsScript?'<script type="module" src="/'+esc(toolMetricsScript)+'"></script>':''):'')+'</head>')
        .replace('<div id="root"></div>',()=>`<div id="root"><a class="commercial-skip" href="#commercial-content">${esc(t.skip)}</a><header class="static-page static-public-header">${navMarkup(language,locale=>alternates[locale])}</header>${body}${footerMarkup(language,alternates)}</div>`);
      const file=join(output,path,'index.html');
      await mkdir(dirname(file),{recursive:true});
      await writeFile(file,html);
      if(indexable)published.push({path,alternates,lastmod:page.updated});
      report.push({id:page.id,category:page.sector,kind:page.kind,language,path,canonical:origin+path,intent:page.intent,
        geography:page.geography??'Québec',inventoryCount:selection?.length??null,review:page.review,
        related:related.map(entry=>entry.alternates[language]),cta,sitemap:indexable,technicallyIndexable:indexable,
        publication:'preview',sources:page.sources.map(source=>commercialSources[source]),lastmod:page.updated});
    }
  }
  await writeFile(join(output,'commercial-sitemap.xml'),sitemapXml(published));
  if(reportFile)await writeFile(reportFile,JSON.stringify({rows:report},null,2)+'\n');
  return published;
}
