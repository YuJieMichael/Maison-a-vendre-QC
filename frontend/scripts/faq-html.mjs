import {faqBrowseLinks,faqIntro,faqItems,faqLabel,faqPath,faqReferenceLabel,faqTitle,groupFaqItems} from '../src/faq-data.ts';
import {metadata} from './resource-seo.mjs';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const link=(href,label)=>'<a href="'+esc(href)+'">'+esc(label)+'</a>';
function questionList(items,lang){
 return items.map(q=>'<details id="'+esc(q.id)+'"><summary><span>'+esc(q.question)+'</span><i aria-hidden="true"></i></summary><p>'+esc(q.answer)+'</p>'+
 ((q.href||q.source)?'<p class="faq-answer-links">'+[q.href&&link(q.href,q.label),q.source&&link(q.source,faqReferenceLabel[lang])].filter(Boolean).join(' ')+'</p>':'')+'</details>').join('');
}
export function renderFaq(page,lang,items=faqItems(page,lang)){
 if(!items.length)return '';
 if(page!=='hub')return '<section id="questions" class="site-faq"><h2>'+esc(faqLabel[lang])+'</h2>'+questionList(items,lang)+'</section>';
 const groups=groupFaqItems(items);
 const browse={en:'Browse topics',fr:'Parcourir les sujets',zh:'浏览主题'}[lang];
 const nav='<nav class="faq-topic-nav" aria-label="'+browse+'"><p>'+browse+'</p><ul>'+groups.map(topic=>'<li>'+link('#topic-'+topic.id,topic.title[lang])+'</li>').join('')+'</ul></nav>';
 const questions=groups.map(topic=>'<section class="faq-topic" id="topic-'+topic.id+'"><h2>'+esc(topic.title[lang])+'</h2>'+questionList(topic.items,lang)+'</section>').join('');
 return '<section id="questions" class="site-faq section faq-hub"><header class="faq-heading"><h1>'+esc(faqTitle[lang])+'</h1><p>'+esc(faqIntro[lang])+'</p></header><div class="faq-topic-layout">'+nav+
 '<div class="faq-topic-results">'+questions+'</div></div><div class="faq-related"><ul>'+faqBrowseLinks(lang).map(l=>'<li>'+link(l.href,l.label)+'</li>').join('')+'</ul></div></section>';
}
export function faqDocument(lang){
 const title=faqTitle[lang]+' | Maison à vendre QC';
 const questions=faqItems('hub',lang);
 const schema={'@context':'https://schema.org','@type':'FAQPage',inLanguage:lang,mainEntity:questions.map(item=>({
  '@type':'Question',name:item.question,acceptedAnswer:{'@type':'Answer',text:item.answer},
 }))};
 return '<!doctype html><html lang="'+(lang==='zh'?'zh-Hans':lang)+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><meta name="description" content="'+esc(faqIntro[lang])+'">'+
  metadata(lang,faqPath,title,faqIntro[lang])+'<script type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</script></head><body><div id="root"><main>'+renderFaq('hub',lang,questions)+'</main></div></body></html>';
}
