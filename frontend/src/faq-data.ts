import data from './faq-content.json' with {type:'json'};
import type {SeoLanguage} from './seo.ts';
import {sellerGuideSlug} from './resource-articles.ts';
import {commercialHubPath} from './commercial-routes.ts';

export const faqPath = (lang: SeoLanguage) => '/'+lang+'/'+(lang==='fr'?'ressources':'resources')+'/faq/';
export const faqRoute = /^\/(?:fr\/ressources|en\/resources|zh\/resources)\/faq\/?$/;
export const faqTitle = {fr:"Questions fréquentes sur l’immobilier au Québec",en:"Québec real estate frequently asked questions",zh:"魁北克房地产常见问题"};
export const faqIntro = {fr:"Trouvez des réponses pratiques pour chercher, comparer et publier une propriété au Québec.",en:"Find practical answers on searching for, comparing and listing Québec properties.",zh:"了解在魁北克查找、比较和发布房源时的常见问题。"};
export const faqLabel = {fr:"Questions fréquentes",en:"Frequently asked questions",zh:"常见问题"};
const articles:Record<string,string> = {
 'seller-checklist':sellerGuideSlug,
 'motel-guide':'motel-nuitees','hotel-guide':'vendre-hotel-chambres','daycare-guide':'garderie-repas',
 'daycare-equipment':'vendre-garderie-inventaire','daycare-fitout':'garderie-amenagement','land-guide':'terrain-branchement',
 'land-winter':'terrain-acces-hiver','business-guide':'acheter-commerce-stock','business-handover':'entreprise-passation',
 'plex-guide':'plex-occupation-revenus','house-guide':'fenetres-maison','condo-guide':'charges-condo-comparer',
 'commercial-guide':'local-commercial-loyer-additionnel','rent-guide':'loyer-et-electricite',
};
const paths:Record<string,string>={catalogue:'proprietes/',rent:'proprietes/?transaction=rent',buyer:'#acheter',publish:'#publier',tax:'taxe-de-bienvenue/',
 'hotel-motel':'proprietes/hotels-motels/',daycare:'proprietes/garderies/',land:'proprietes/terrains/',business:'proprietes/entreprises/',
 montreal:'proprietes/ville/montreal/',brossard:'proprietes/ville/brossard/',longueuil:'proprietes/ville/longueuil/'};
export const faqCategories:Record<string,Record<SeoLanguage,string>>={
 platform:{fr:'Maison à vendre QC',en:'Maison à vendre QC',zh:'Maison à vendre QC'},
 search:{fr:'Recherche de propriétés',en:'Property search',zh:'寻找房源'}, privacy:{fr:'Confidentialité',en:'Privacy',zh:'隐私'},
 buy:{fr:'Acheter une maison',en:'Buying a house',zh:'买独立屋'}, sell:{fr:'Vendre une maison',en:'Selling a house',zh:'卖独立屋'},
 condo:{fr:'Acheter un condo',en:'Buying a condo',zh:'买共管公寓'}, plex:{fr:'Acheter un plex',en:'Buying a plex',zh:'买多单元楼'},
 investment:{fr:'Investissement immobilier',en:'Real estate investment',zh:'房地产投资'},commercial:{fr:'Immobilier commercial',en:'Commercial real estate',zh:'商业地产'},
 hotel:{fr:'Hôtels et motels',en:'Hotels and motels',zh:'酒店与汽车旅馆'},daycare:{fr:'Garderies',en:'Daycares',zh:'托儿机构'},
 land:{fr:'Terrains',en:'Land',zh:'土地'},business:{fr:'Entreprises à vendre',en:'Businesses for sale',zh:'待售生意'},
 financing:{fr:'Financement immobilier',en:'Property financing',zh:'房产融资'},inspection:{fr:'Inspection immobilière',en:'Property inspections',zh:'验房'},
 tax:{fr:'Taxes et frais',en:'Taxes and fees',zh:'税费'},publication:{fr:'Publication d’annonces',en:'Listing submission',zh:'发布房源'},
 documents:{fr:'Documents et démarches',en:'Documents and next steps',zh:'文件与流程'},quebec:{fr:'Immobilier au Québec',en:'Québec real estate',zh:'魁北克房地产'},
 newcomers:{fr:'Nouveaux arrivants',en:'Newcomers',zh:'新移居者'},
};
export type FaqItem={id:string;category:string;question:string;answer:string;href?:string;label?:string;source?:string};
export const faqTopics = [
 {id:'getting-started', title:{fr:'Premiers pas',en:'Getting started',zh:'入门指南'},categories:['platform','search','privacy','quebec','newcomers']},
 {id:'buying', title:{fr:'Acheter et financer',en:'Buying and financing',zh:'购房与融资'},categories:['buy','financing','inspection','tax','documents']},
 {id:'listing', title:{fr:'Vendre et publier',en:'Selling and listing',zh:'出售与发布'},categories:['sell','publication']},
 {id:'property-types', title:{fr:'Types de propriétés',en:'Property types',zh:'房产类型'},categories:['condo','plex','land']},
 {id:'business', title:{fr:'Investissement et entreprises',en:'Investment and business',zh:'投资与商业'},categories:['investment','commercial','hotel','daycare','business']},
];
export const groupFaqItems = (items: readonly FaqItem[]) => faqTopics.map(topic=>({
 ...topic,
 items:items.filter(item=>topic.categories.includes(item.category)),
})).filter(topic=>topic.items.length);
export const faqReferenceLabel={fr:'Source officielle',en:'Source',zh:'资料来源'};
export function faqItems(page:string,lang:SeoLanguage):FaqItem[]{
 const entries=page==='hub'?data:data.filter(row=>row.page===page);
 return entries.map(row=>{
  const [question,answer]=row[lang];
  const commercialLink=page==='hub'&&row.id==='actifs-locaux';
  const link=commercialLink?commercialHubPath(lang):articles[row.destination]?'/ressources/'+articles[row.destination]+'/'+lang+'/':paths[row.destination]?'/'+lang+'/'+paths[row.destination]:undefined;
  return {id:'faq-'+row.id,category:row.category,question,answer,source:row.source||undefined,
    href:link,label:
      commercialLink?{en:'Explore commercial acquisition guides',fr:'Voir les guides d’acquisition commerciale',zh:'查看商业收购指南'}[lang]:
      row.destination==='seller-checklist'?{en:'View the listing checklist',fr:'Voir la liste de préparation',zh:'查看发布准备清单'}[lang]:
      articles[row.destination]?{fr:'Consulter le guide',en:'Read the guide',zh:'阅读指南'}[lang]:
      ({buyer:{fr:'Soumettre mes critères',en:'Share my criteria',zh:'提交找房条件'},publish:{fr:'Soumettre une annonce',en:'Submit a listing',zh:'提交房源'},tax:{fr:'Calculer la taxe de bienvenue',en:'Estimate transfer duties',zh:'估算欢迎税'}} as Record<string,Record<SeoLanguage,string>>)[row.destination]?.[lang]??{fr:'Voir les annonces',en:'Browse listings',zh:'查看房源'}[lang]};
 });
}
export function faqBrowseLinks(lang:SeoLanguage){
 return ['hotel-motel','daycare','land','business'].map((page,i)=>({href:'/'+lang+'/'+paths[page],label:faqCategories[['hotel','daycare','land','business'][i]][lang]}));
}
