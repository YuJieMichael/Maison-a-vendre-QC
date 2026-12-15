import type {SeoLanguage} from './seo.ts';
import type {PropertyType} from '../../supabase/functions/_shared/listing-input.ts';
import {selectablePropertyTypes} from './property-categories.ts';

export const resourceIndexPath = '/ressources/index.json';
export const resourceHubPath = (lang: SeoLanguage) => `/${lang}/${lang === 'fr' ? 'ressources' : 'resources'}/`;
export const resourceArticlePath = (slug: string, lang: SeoLanguage) => `/ressources/${slug}/${lang}/`;
export const sellerGuideSlug = 'publier-une-annonce';
export const sellerGuidePath = (lang: SeoLanguage) => resourceArticlePath(sellerGuideSlug, lang);
export const resourceCollections: (PropertyType|'general')[] = [...selectablePropertyTypes,'commercial','general'];

export function firstResourceCard<T extends {propertyType?:string;date:string}>(posts:readonly T[]) {
  const ordered=[...posts].sort((a,b)=>b.date.localeCompare(a.date));
  for(const collection of resourceCollections){
    const post=ordered.find(item=>(item.propertyType??'general')===collection);
    if(post)return post;
  }
}
export type ResourceEdition = {title:string; summary:string; imageAlt:string; audience:string; image?:string};
export type ResourceArticle = {slug:string; date:string; propertyType?:string; status?:string; draft?:boolean; editions:Partial<Record<SeoLanguage,ResourceEdition>>};
export type HomeResource = {href:string; image:string; imageAlt:string; title:string; summary:string; date:string; propertyType?:string};

export function selectHomeResources(index: unknown, lang: SeoLanguage): HomeResource[] {
  if (!Array.isArray(index)) return [];
  const today = new Intl.DateTimeFormat('en-CA', {timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit'}).format();
  const articles: HomeResource[] = [];
  for (const entry of index as ResourceArticle[]) {
    if (!entry || entry.draft || (entry.status && entry.status !== 'published')) continue;
    if (typeof entry.slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.slug) ||
        typeof entry.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(entry.date) || entry.date > today ||
        !Number.isFinite(Date.parse(entry.date))) continue;
    const edition = entry.editions?.[lang];
    if (!edition || ![edition.title,edition.summary,edition.imageAlt].every(value=>typeof value==='string' && value.trim())) continue;
    const file = edition.image ?? 'thumbnail.webp';
    if (!/^[a-z0-9][a-z0-9._-]*\.(?:webp|jpe?g|png|avif)$/i.test(file)) continue;
    const href = resourceArticlePath(entry.slug,lang);
    articles.push({href,image:href+file,imageAlt:edition.imageAlt,title:edition.title,summary:edition.summary,date:entry.date,propertyType:entry.propertyType});
  }
  return articles.sort((a,b)=>b.date.localeCompare(a.date));
}
