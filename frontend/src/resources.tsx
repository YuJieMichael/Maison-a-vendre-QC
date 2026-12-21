import {faqPath,faqLabel} from './faq-routes';
import {firstResourceCard,resourceCollections,resourceIndexPath} from './resource-articles';
import {useEffect, useState} from "react";
import type {Language} from "./seller-copy";

import {listingsCopy} from "./listings-copy";
import type {PropertyType} from "../../supabase/functions/_shared/listing-input";

const general = {fr: "Guides pratiques", en: "General guides", zh: "通用指南"};
const all = {fr: "Tous les types", en: "All property types", zh: "所有物业类型"};

type Edition = {
  audience: string;
  title: string;
  summary: string;
  imageAlt: string;
  image?: string;
};

type Article = {
  date: string;
  slug: string;
  propertyType?: PropertyType;
  editions: Record<Language, Edition>;
};

export function Resources({lang, title}: {lang: Language; title: string}) {
  const [posts, setPosts] = useState<Article[]>(()=>{
    try {const seed=document.getElementById('resource-index-seed')?.textContent;return seed?JSON.parse(seed):[];} catch{return [];}
  });
  const [query,setQuery]=useState('');
  const [filter, setFilter] = useState<string>('');
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if(posts.length)return;
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(resourceIndexPath, {signal: controller.signal, cache: "no-cache"});
        if (!response.ok) throw new Error(String(response.status));
        const articles: Article[] = await response.json();
        setPosts(articles.sort((a, b) => b.date.localeCompare(a.date)));
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    void load();
    return () => controller.abort();
  }, []);
  const formatDate = new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : lang+'-CA',{dateStyle:'medium',timeZone:'UTC'});
  const term=query.trim().toLocaleLowerCase();
  const visiblePosts=posts.filter(post=>
    (!filter||(post.propertyType??'general')===filter)&&
    (post.editions[lang].title+' '+post.editions[lang].summary).toLocaleLowerCase().includes(term));
  const lead=firstResourceCard(visiblePosts);
  return <section id="ressources" className="section resources-hub">
    <header className="resource-heading"><h1>{title}</h1><a href={faqPath(lang)}>{faqLabel[lang]}</a></header>
    {failed && <p role="status">{{fr:"Les articles sont temporairement indisponibles.", en:"Articles are temporarily unavailable.", zh:"文章暂时无法加载。"}[lang]}</p>}
    <div className="resource-filters">
      <label className="resource-filter">{{fr:"Rechercher un guide",en:"Search guides",zh:"搜索指南"}[lang]}
        <input type="search" value={query} onChange={event=>setQuery(event.target.value)} />
      </label>
      <label className="resource-filter">{listingsCopy[lang].type}
        <select value={filter} onChange={event=>setFilter(event.target.value)}>
          <option value="">{all[lang]}</option>
          {resourceCollections.filter(type => posts.some(post => (post.propertyType ?? "general") === type)).map(type =>
            <option key={type} value={type}>{type === "general" ? general[lang] : listingsCopy[lang].types[type]}</option>)}
        </select>
      </label>
    </div>
    {posts.length>0&&visiblePosts.length===0&&<p role="status">{{fr:'Aucun guide ne correspond à ces critères.',en:'No guides match these filters.',zh:'没有符合这些筛选条件的指南。'}[lang]}</p>}
    {resourceCollections.map(type => {
      const articles = visiblePosts.filter(post => (post.propertyType ?? 'general') === type);
      if (!articles.length) return null;
      return <section className="resource-collection" key={type} data-property-type={type}>
        <h2>{type === "general" ? general[lang] : listingsCopy[lang].types[type]}</h2>
        <div className="resource-cards">{articles.map(post => {
          const edition = post.editions[lang];
          const base = '/ressources/' + post.slug + '/' + lang + '/';
          return <article key={post.slug} lang={lang}>
            <a href={base}>
              <img src={base + (edition.image ?? 'thumbnail.webp')} alt={edition.imageAlt} width="1200" height="630"
                loading={post===lead?'eager':'lazy'} fetchPriority={post===lead?'high':undefined} />
              <small>{edition.audience} · <time dateTime={post.date}>{formatDate.format(new Date(post.date))}</time></small>
              <h3>{edition.title}</h3>
            </a>
            <p>{edition.summary}</p>
          </article>;
        })}</div>
      </section>;
    })}
  </section>;
}
