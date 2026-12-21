import {createElement as h} from 'react';
import {faqItems,faqReferenceLabel} from './faq-data.ts';
import {faqPath} from './faq-routes.ts';
import {freeListingCopy} from './free-listing-copy.ts';
import {homeEditorialCopy} from './home-editorial-copy.ts';
import {listingsCopy} from './listings-copy.ts';
import {resourceHubPath, type HomeResource} from './resource-articles.ts';
import {homePath, type SeoLanguage} from './seo.ts';
import {Action} from './home-editorial-action.ts';
import type {HomeFooterCity} from './site-footer.ts';
export {HomeOfferAnnouncement,SiteFooter} from './site-footer.ts';

type Props = {lang: SeoLanguage};
export type HomeEditorialSeed = {lang:SeoLanguage; articles:HomeResource[]; cities:HomeFooterCity[]};

const sellerPhoto = {src:'/centris/26059437/004.webp', srcSet:'/hero/home-owner-640.webp 640w, /centris/26059437/004.webp 1260w', width:1260, height:840};
const buyerPhoto = {src:'/centris/27777524/010.webp', srcSet:'/hero/home-buyer-640.webp 640w, /centris/27777524/010.webp 1260w', width:1260, height:840};

const articleDate = (lang: SeoLanguage, date: string) => new Intl.DateTimeFormat(
  lang === 'zh' ? 'zh-CN' : `${lang}-CA`, {dateStyle:'medium', timeZone:'UTC'},
).format(new Date(date));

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

