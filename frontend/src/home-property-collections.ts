import {createElement as h} from 'react';
import {catalogueHref, cataloguePath, categoryPath, homePath, type SeoLanguage} from './seo.ts';

export const homePropertyTypeLabels = {
  en: {hotel:'Hotels & motels',daycare:'Daycares',house:'Houses',condo:'Condos',land:'Land',business:'Businesses'},
  fr: {hotel:'Hôtels et motels',daycare:'Garderies',house:'Maisons',condo:'Condos',land:'Terrains',business:'Entreprises'},
  zh: {hotel:'酒店与汽车旅馆',daycare:'托儿所',house:'独立屋',condo:'公寓',land:'土地',business:'企业'},
};

const collectionCopy = {
  en: {title:'Explore by property type.',browse:'Browse all listings',wanted:'Post a property request'},
  fr: {title:'Par type de propriété',browse:'Voir toutes les annonces',wanted:'Publier ma recherche'},
  zh: {title:'按房产类型浏览',browse:'浏览全部房源',wanted:'发布匿名求购卡'},
};

const collection = [
  {type:'hotel', key:'hotels', href:(lang:SeoLanguage)=>categoryPath(lang,'hotel-motel'), featured:true},
  {type:'daycare', key:'daycares', href:(lang:SeoLanguage)=>categoryPath(lang,'daycare'), featured:true},
  {type:'house', key:'houses', href:(lang:SeoLanguage)=>catalogueHref(lang,'type=house')},
  {type:'condo', key:'condos', href:(lang:SeoLanguage)=>catalogueHref(lang,'type=condo')},
  {type:'land', key:'land', href:(lang:SeoLanguage)=>categoryPath(lang,'land')},
  {type:'business', key:'businesses', href:(lang:SeoLanguage)=>categoryPath(lang,'business')},
] as const;

export function HomePropertyCollections({lang}: {lang:SeoLanguage}) {
  const t = collectionCopy[lang];
  return h('section', {className:'home-property-collections',id:'home-property-types','aria-labelledby':'home-property-types-title'},
    h('header', {className:'home-collections-heading'},
      h('h2',{id:'home-property-types-title'},t.title)),
    h('nav', {'aria-labelledby':'home-property-types-title'},
      h('ul',{className:'home-collections-grid'},...collection.map(item=>{
        const featured = 'featured' in item;
        const asset = `/hero/collections/${item.key}`;
        return h('li',{key:item.key,className:featured?'home-collection-featured':undefined},
          h('a',{className:'home-collection-link',href:item.href(lang)},
            h('span',{className:'home-collection-photo'},
              h('img',{src:asset+'-768.webp',srcSet:`${asset}-384.webp 384w, ${asset}-768.webp 768w`,
                sizes:'(max-width: 700px) 46vw, (max-width: 1000px) 31vw, (max-width: 96rem) 16vw, 245px',
                width:768,height:512,alt:'',loading:'lazy',decoding:'async'})),
            h('span',{className:'home-collection-title'},homePropertyTypeLabels[lang][item.type])));
      }))),
    h('div',{className:'home-collections-actions'},
      h('a',{href:cataloguePath(lang)},t.browse),
      h('a',{href:homePath(lang)+'#recherches'},t.wanted)),
  );
}
