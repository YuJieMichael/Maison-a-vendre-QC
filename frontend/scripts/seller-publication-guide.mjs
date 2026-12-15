import {freeListingCopy} from '../src/free-listing-copy.ts';
import {homePath} from '../src/seo.ts';
import {faqPath} from '../src/faq-data.ts';
import {hub,metadata,origin} from './resource-seo.mjs';
import {sellerGuidePath} from '../src/resource-articles.ts';

export {sellerGuidePath,sellerGuideSlug} from '../src/resource-articles.ts';
const copy={
  en:{
    title:'List a property in Québec',
    summary:'Prepare the details and photos for a sale or rental listing, and see how the first 30 days of publication work.',
    checklist:'What to have ready',
    steps:['Choose Sell or Rent out. Have an asking price for a sale or a monthly rent for a rental.',
      'Put the facts a visitor can verify first: the property type, city, area and any parking. State what is included and leave uncertain details for confirmation.',
      'Choose a current cover photo and additional views you have permission to use. Check that photos show the property clearly and do not show personal documents or contact information.',
      'Preview the listing and check the details before submitting it. Your name, email and phone are collected separately for follow-up.'],
    process:'What happens after you submit',
    review:'The team reviews the listing before it appears in the catalogue. Publication makes the listing available to visitors and does not create a brokerage agreement.',
    action:'Prepare my listing', faq:'Listing questions',
  },
  fr:{
    title:'Publier une annonce immobilière au Québec',
    summary:'Préparez les renseignements et les photos pour une vente ou une location, et découvrez comment fonctionnent les 30 premiers jours de publication.',
    checklist:'Les éléments à préparer',
    steps:['Choisissez Vendre ou Mettre en location. Préparez le prix demandé pour une vente ou le loyer mensuel pour une location.',
      'Commencez par les renseignements vérifiables : type de propriété, ville, superficie et stationnement, s’il y a lieu. Précisez ce qui est inclus et signalez les détails qui restent à confirmer.',
      'Choisissez une photo de couverture récente et d’autres vues que vous avez le droit de publier. Assurez-vous que le bien est clairement visible et que les images ne montrent ni documents personnels ni coordonnées.',
      'Vérifiez les renseignements dans l’aperçu avant d’envoyer l’annonce. Votre nom, votre courriel et votre numéro de téléphone sont recueillis séparément pour le suivi.'],
    process:'Après la soumission',
    review:'L’équipe examine l’annonce avant qu’elle paraisse dans le catalogue. La publication rend l’annonce accessible aux visiteurs et ne constitue pas un mandat de courtage.',
    action:'Préparer mon annonce', faq:'Questions sur la publication',
  },
  zh:{
    title:'在魁北克发布房源',
    summary:'了解出售或出租房源前需要准备的资料和照片，以及审核通过后首 30 天的展示安排。',
    checklist:'发布前请准备',
    steps:['选择出售或出租。出售时请准备挂牌价格，出租时请准备月租金。',
      '优先填写可核实的信息，包括物业类型、所在城市、面积和停车情况。说明价格包含哪些项目，并标明仍需确认的细节。',
      '选择一张近期的封面照片，并补充有权发布的其他照片。确保照片能清楚展示物业，并且不含个人文件或联系方式。',
      '提交前先预览并核对。姓名、电子邮箱和电话号码将单独收集，仅用于跟进。'],
    process:'提交之后',
    review:'房源经团队审核后才会在目录中公开展示。发布房源仅提供展示服务，不构成经纪委托。',
    action:'准备发布房源', faq:'房源发布常见问题',
  },
};
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(href,label)=>`<a href="${esc(href)}">${esc(label)}</a>`;

export function sellerGuide(lang){
  const info=copy[lang], offer=freeListingCopy[lang];
  const resources={en:'Resources',fr:'Ressources',zh:'资源'}[lang];
  const title=info.title+' | Maison à vendre QC';
  const url=origin+sellerGuidePath(lang);
  const schema={'@context':'https://schema.org','@type':'WebPage','@id':url+'#page',url,name:info.title,
    description:info.summary,publisher:{'@type':'Organization','@id':origin+'/#organization',name:'Maison à vendre QC'}};
  return `<!doctype html><html lang="${lang==='zh'?'zh-Hans':lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(info.summary)}">${metadata(lang,sellerGuidePath,title,info.summary)}<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script><link rel="stylesheet" href="/ressources/article.css"></head><body><div id="root"><main><article class="resource-story"><header>${link(hub(lang),resources)}<h1>${esc(info.title)}</h1><p>${esc(info.summary)}</p></header><section><h2>${esc(info.checklist)}</h2><ol>${info.steps.map(step=>`<li>${esc(step)}</li>`).join('')}</ol></section><section><h2>${esc(info.process)}</h2><p>${esc(info.review)}</p><p>${esc(offer.bannerText)} ${esc(offer.bannerReminder)}</p><p>${link(homePath(lang)+'#terms',offer.termsLink)}</p><p>${link(homePath(lang)+'#publier',info.action)}</p><p>${link(faqPath(lang)+'#topic-listing',info.faq)}</p></section></article></main></div></body></html>`;
}
