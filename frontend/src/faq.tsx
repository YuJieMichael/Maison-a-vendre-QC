import {useEffect,useState} from 'react';
import {faqBrowseLinks,faqCategories,faqIntro,faqItems,faqLabel,faqReferenceLabel,faqTitle,groupFaqItems,type FaqItem} from './faq-data';
import type {SeoLanguage} from './seo';

const copy = {
 fr:{search:'Rechercher une question',topic:'Catégorie',all:'Toutes les catégories',browse:'Parcourir les sujets',empty:'Aucune question ne correspond. Essayez un autre mot ou choisissez une autre catégorie.',reset:'Réinitialiser les filtres',guides:'Guides par type de propriété',request:'Transmettre mes critères'},
 en:{search:'Search questions',topic:'Category',all:'All categories',browse:'Browse topics',empty:'No questions match. Try another search term or choose another category.',reset:'Reset filters',guides:'Guides by property type',request:'Submit my criteria'},
 zh:{search:'搜索问题',topic:'类别',all:'所有类别',browse:'浏览主题',empty:'没有匹配的问题。请尝试其他关键词或选择其他类别。',reset:'重置筛选',guides:'按房产类型浏览指南',request:'提交找房条件'},
};
const normalize=(value:string)=>value.normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase().trim();

function Question({lang,item}:{lang:SeoLanguage;item:FaqItem}){
 return <details id={item.id}>
  <summary><span>{item.question}</span><i aria-hidden="true"/></summary>
  <p>{item.answer}</p>
  {(item.href||item.source)&&<p className="faq-answer-links">{item.href&&<a href={item.href}>{item.label}</a>}{item.source&&<a href={item.source}>{faqReferenceLabel[lang]}</a>}</p>}
 </details>;
}

export function FaqSection({lang,page,items=faqItems(page,lang)}:{lang:SeoLanguage;page:string;items?:FaqItem[]}){
 const [query,setQuery]=useState('');
 const [category,setCategory]=useState('');
 const hub=page==='hub';
 const t=copy[lang];
 const term=normalize(query);
 const visible=items.filter(item=>(!category||item.category===category)&&normalize(item.question+' '+item.answer).includes(term));
 const groups=groupFaqItems(visible);
 const topics=groupFaqItems(items);
 useEffect(()=>{
  if(!/^#faq-[a-z0-9-]+$/.test(location.hash))return;
  const item=document.getElementById(location.hash.slice(1));
  if(item instanceof HTMLDetailsElement){item.open=true;item.scrollIntoView({block:'start'});}
 },[page,lang]);
 if(!items.length)return null;
 if(!hub)return <section id="questions" className="site-faq"><h2>{faqLabel[lang]}</h2>{items.map(item=><Question key={item.id} lang={lang} item={item}/>)}</section>;
 return <section id="questions" className="site-faq section faq-hub">
  <header className="faq-heading"><h1>{faqTitle[lang]}</h1><p>{faqIntro[lang]}</p></header>
  <div className="faq-filters">
   <label>{t.search}<input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label>
   <label>{t.topic}<select value={category} onChange={e=>setCategory(e.target.value)}><option value="">{t.all}</option>
    {topics.map(topic=><optgroup key={topic.id} label={topic.title[lang]}>{[...new Set(topic.items.map(item=>item.category))].map(key=><option value={key} key={key}>{faqCategories[key][lang]}</option>)}</optgroup>)}
   </select></label>
  </div>
  <div className="faq-topic-layout">
   <nav className="faq-topic-nav" aria-label={t.browse}><p>{t.browse}</p><ul>{groups.map(topic=><li key={topic.id}><a href={'#topic-'+topic.id}>{topic.title[lang]}</a></li>)}</ul></nav>
   <div className="faq-topic-results">
    {!visible.length&&<div className="faq-empty"><p role="status">{t.empty}</p><button type="button" onClick={()=>{setQuery('');setCategory('');}}>{t.reset}</button></div>}
    {groups.map(topic=><section className="faq-topic" key={topic.id} id={'topic-'+topic.id}>
     <h2>{topic.title[lang]}</h2>
     {topic.items.map(item=><Question key={item.id} lang={lang} item={item}/>)}
    </section>)}
   </div>
  </div>
  <div className="faq-related"><h2>{t.guides}</h2><ul>{faqBrowseLinks(lang).map(link=><li key={link.href}><a href={link.href}>{link.label}</a></li>)}</ul><a href={'/'+lang+'/#acheter'}>{t.request}</a></div>
 </section>;
}
