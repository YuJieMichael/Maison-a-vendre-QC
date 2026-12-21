import {createElement as h, type ReactNode} from 'react';
import {Globe, House, Plus} from 'lucide-react';
import {faqItems, faqLabel, faqPath, faqReferenceLabel, faqTitle} from './faq-data.ts';
import {freeListingCopy} from './free-listing-copy.ts';
import {homeEditorialCopy} from './home-editorial-copy.ts';
import {homePropertyTypeLabels} from './home-property-collections.ts';
import {listingsCopy} from './listings-copy.ts';
import {resourceHubPath, type HomeResource} from './resource-articles.ts';
import {catalogueHref, cataloguePath, categories, categoryPath, cityPath, homePath, welcomeTaxPath, welcomeTaxSeo, type SeoLanguage} from './seo.ts';
import {socialProfiles} from './social-profiles.ts';

type Props = {lang: SeoLanguage};
export type HomeFooterCity = {slug:string; name:string};
export type HomeEditorialSeed = {lang:SeoLanguage; articles:HomeResource[]; cities:HomeFooterCity[]};

const sellerPhoto = {src:'/centris/26059437/004.webp', srcSet:'/hero/home-owner-640.webp 640w, /centris/26059437/004.webp 1260w', width:1260, height:840};
const buyerPhoto = {src:'/centris/27777524/010.webp', srcSet:'/hero/home-buyer-640.webp 640w, /centris/27777524/010.webp 1260w', width:1260, height:840};

const articleDate = (lang: SeoLanguage, date: string) => new Intl.DateTimeFormat(
  lang === 'zh' ? 'zh-CN' : `${lang}-CA`, {dateStyle:'medium', timeZone:'UTC'},
).format(new Date(date));

function Action({href, children, solid = false}: {href:string; children:ReactNode; solid?:boolean}) {
  return h('a', {href, className:solid?'home-editorial-action is-solid':'home-editorial-action'},
    children);
}

export function HomeOfferAnnouncement({lang}: Props) {
  const {announcement,learn} = homeEditorialCopy[lang].seller;
  return h('div', {className:'home-offer-announcement'},
    h('p', null, h('span', null, announcement), ' ', h('a', {href:homePath(lang)+'#processus'}, learn)));
}

function SellerInvitation({lang}: Props) {
  const copy = homeEditorialCopy[lang].seller;
  const home = homePath(lang);
  return h('section', {className:'home-seller-invitation',id:'processus',tabIndex:-1,'aria-labelledby':'home-seller-title'},
    h('div', {className:'home-seller-copy'},
      h('p', {className:'home-seller-label'}, copy.label),
      h('h2', {id:'home-seller-title'}, copy.title),
      h('p', {className:'home-seller-description'}, copy.description, ' ', h('span', null, copy.offer)),
      h(Action, {href:home+'#publier',solid:true,children:copy.cta}),
      h('p', {className:'home-seller-reassurance'},
        h('span', null, copy.note), ' ', h('a', {href:home+'#terms'}, freeListingCopy[lang].termsLink))),
    h('img', {...sellerPhoto, sizes:'(max-width: 680px) 94vw, (max-width: 96rem) 49vw, 730px',
      className:'home-seller-photo', alt:'', loading:'lazy', decoding:'async'}));
}

function BuyerAcquisition({lang}: Props) {
  const copy = homeEditorialCopy[lang].buyer;
  return h('section', {className:'home-acquisition home-acquisition-buyer', 'aria-labelledby':'home-buyer-title'},
    h('div', {className:'home-acquisition-copy'},
      h('h2', {id:'home-buyer-title'}, copy.title),
      h('p', {className:'home-acquisition-description'}, copy.description),
      h(Action, {href:homePath(lang)+'#acheter', solid:true, children:copy.cta}),
      ),
    h('img', {...buyerPhoto, sizes:'(max-width: 680px) 94vw, (max-width: 95rem) 51vw, 800px',
      className:'home-acquisition-image', alt:'', loading:'lazy', decoding:'async'}),
  );
}

function HomeInsights({lang, articles}: Props & {articles:HomeResource[]}) {
  const copy = homeEditorialCopy[lang].articles;
  const types: Record<string,string> = listingsCopy[lang].types;
  return h('section', {className:'home-insights', 'aria-labelledby':'home-insights-title'},
    h('div', {className:'home-editorial-heading'},
      h('h2', {id:'home-insights-title'}, copy.title),
      h(Action, {href:resourceHubPath(lang), children:copy.all})),
    articles.length > 0 && h('div', {className:'home-insights-grid'}, ...articles.map(article =>
      h('article', {key:article.href},
        h('a', {href:article.href, className:'home-insight-link'},
          h('img', {src:article.image, alt:article.imageAlt, width:1200, height:630, loading:'lazy', decoding:'async'}),
          h('p', {className:'home-insight-meta'}, h('span', null, types[article.propertyType ?? ''] || copy.general),
            h('time', {dateTime:article.date}, articleDate(lang,article.date))),
          h('h3', null, article.title)),
        h('p', {className:'home-insight-summary'}, article.summary),
      ))),
  );
}

export function HomeEditorial({lang, articles}: Props & {articles:HomeResource[]}) {
  const copy = homeEditorialCopy[lang];
  return h('div', {className:'home-editorial', id:'parcours'},
    h(SellerInvitation, {lang}),
    h(BuyerAcquisition, {lang}),
    h(HomeInsights, {lang, articles}),
    h('section', {className:'home-faq', id:'questions', 'aria-labelledby':'home-faq-title'},
      h('h2', {id:'home-faq-title'}, copy.faq.title),
      h('div', {className:'home-faq-questions'},
        h('details', {id:'approche'},
          h('summary', null, {fr:'Quels types de propriétés puis-je trouver ?',en:'What types of properties can I find?',zh:'可以查找哪些类型的房源？'}[lang], h('span', {className:'home-faq-symbol', 'aria-hidden':true})),
          h('p', null, copy.platform.features.slice(0,2).map(feature=>feature[1]).join(' '))),
        ...faqItems('home',lang).map(item=>
        h('details', {key:item.id, id:item.id},
          h('summary', null, item.question, h('span', {className:'home-faq-symbol', 'aria-hidden':true})),
          h('p', null, item.answer),
          (item.href || item.source) && h('p', {className:'home-faq-links'},
            item.href && h('a', {href:item.href}, item.label),
            item.source && h('a', {href:item.source}, faqReferenceLabel[lang]))))),
      h(Action, {href:faqPath(lang), children:copy.faq.all})),
  );
}

type FooterLink = {href:string; label:string; title?:string};
function FooterGroup({title, mobileTitle, links, landmarkLabel, className = ''}: {
  title:string; mobileTitle:string; links:FooterLink[]; landmarkLabel:string; className?:string;
}) {
  const list = h('ul', null, ...links.map(({href,label,title})=>
    h('li', {key:href}, h('a', {href,title}, label))));

  return h('nav', {className:`home-footer-group ${className}`.trim(), 'aria-label':landmarkLabel},
    h('div', {className:'home-footer-group-desktop'}, h('h2', null, title), list),
    h('details', {className:'home-footer-group-mobile'},
      h('summary', null, mobileTitle, h(Plus, {'aria-hidden':true, size:18})),
      list));
}

function FooterClosing({lang}: Props) {
  const copy = homeEditorialCopy[lang].closing;
  return h('section', {className:'home-footer-closing', 'aria-labelledby':'footer-closing-title'},
    h('div', {className:'home-footer-closing-copy'},
      h('h2', {id:'footer-closing-title'}, copy.title),
      h('div', {className:'home-footer-actions'},
        h(Action, {href:cataloguePath(lang), solid:true, children:[
          h('span', {className:'home-footer-browse-desktop', key:'desktop'}, copy.browse),
          h('span', {className:'home-footer-browse-mobile', key:'mobile'}, copy.mobileBrowse),
        ]}),
        h(Action, {href:homePath(lang)+'#publier', children:copy.publish}))),
    h('div', {className:'home-footer-landscape'},
      h('img', {src:'/hero/collections/land-768.webp',
        srcSet:'/hero/collections/land-768.webp 768w, /hero/footer-landscape-1536.webp 1536w',
        sizes:'(max-width: 680px) max(100vw, 615px), 100vw',
        width:768, height:512, alt:'', loading:'lazy', decoding:'async'})));
}

type FooterProps = Props & {
  cities: HomeFooterCity[];
  settings?: ReactNode;
  languageLinks?: Record<SeoLanguage,string>;
};

export function SiteFooter({lang, cities, settings, languageLinks}: FooterProps) {
  const t = homeEditorialCopy[lang].footer;
  const home = homePath(lang);
  const email = 'info@maisonavendreqc.ca';
  const languages = {fr:'Français',en:'English',zh:'中文'} as const;
  const hasCities = cities.length > 0;
  const footerLabel=(label:string)=>({en:`Footer: ${label}`,fr:`Pied de page : ${label}`,zh:`页脚：${label}`}[lang]);
  return h('footer', {className:'home-editorial-footer'},
    h(FooterClosing, {lang}),
    h('div', {className:'home-footer-shell'},
      h('div', {className:hasCities?'home-footer-columns has-cities':'home-footer-columns'},
        h('div', {className:'home-footer-identity'},
          h('a', {href:home, className:'home-footer-brand'},
            h(House, {'aria-hidden':true, size:20, strokeWidth:1.5}), 'Maison à vendre Québec'),
          h('p', null, t.description),
          h('a', {href:`mailto:${email}`, className:'home-footer-email', 'aria-label':`${t.contact} · ${email}`}, email),
          h('nav', {className:'home-footer-socials', 'aria-label':t.socials},
            ...Object.entries(socialProfiles).map(([label,href])=>h('a', {key:href, href, target:'_blank', rel:'noopener noreferrer'}, label)))),
        h(FooterGroup, {title:t.categories, landmarkLabel:footerLabel(t.categories), mobileTitle:t.mobileCategories, links:[
          {href:cataloguePath(lang),label:t.allProperties},
          {href:catalogueHref(lang,'type=house'),label:homePropertyTypeLabels[lang].house},
          {href:catalogueHref(lang,'type=condo'),label:homePropertyTypeLabels[lang].condo},
          ...categories.map(type=>({href:categoryPath(lang,type),label:listingsCopy[lang].types[type]})),
        ]}),
        h(FooterGroup, {title:t.links, landmarkLabel:footerLabel(t.links), mobileTitle:t.mobileLinks, links:[
          {href:resourceHubPath(lang),label:t.resources}, {href:faqPath(lang),label:faqLabel[lang],title:faqTitle[lang]},
          {href:welcomeTaxPath(lang),label:welcomeTaxSeo[lang].heading},
          {href:home+'#approche',label:{fr:'À propos',en:'About',zh:'关于我们'}[lang]},
          {href:home+'#processus',label:{fr:'Comment ça marche',en:'How it works',zh:'发布流程'}[lang]},
          {href:home+'#publier',label:t.seller}, {href:home+'#acheter',label:t.buyer},
          {href:home+'#recherches',label:t.requests}, {href:home+'#visite-3d',label:t.tours},
        ]}),
        hasCities && h(FooterGroup, {title:t.cities, landmarkLabel:footerLabel(t.cities), mobileTitle:t.mobileCities, className:'home-footer-cities', links:cities.map(city=>({href:cityPath(lang,city.slug),label:city.name}))})),
      h('div', {className:'home-footer-bottom'},
        h('nav', {className:'home-footer-languages', 'aria-label':t.languages},
          h(Globe, {'aria-hidden':true, size:16}),
          ...(Object.keys(languages) as SeoLanguage[]).map(language=>
            h('a', {key:language,href:languageLinks?.[language] ?? homePath(language),lang:language,
              'aria-current':language===lang?'page':undefined}, languages[language]))),
        h('nav', {className:'home-footer-legal', 'aria-label':t.legal},
          h('a', {href:home+'#privacy'}, t.privacy), h('a', {href:home+'#terms'}, t.terms),
          h('a', {href:lang==='fr'?'https://www.oaciq.com/fr/grand-public/':'https://www.oaciq.com/en/general-public/',target:'_blank',rel:'noopener noreferrer'}, 'OACIQ'),
          settings))),
  );
}
