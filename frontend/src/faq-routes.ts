import type {SeoLanguage} from './seo.ts';

export const faqPath = (lang: SeoLanguage) => '/'+lang+'/'+(lang==='fr'?'ressources':'resources')+'/faq/';
export const faqRoute = /^\/(?:fr\/ressources|en\/resources|zh\/resources)\/faq\/?$/;
export const faqTitle = {fr:"Questions fréquentes sur l’immobilier au Québec",en:"Québec real estate frequently asked questions",zh:"魁北克房地产常见问题"};
export const faqIntro = {fr:"Trouvez des réponses pratiques pour chercher, comparer et publier une propriété au Québec.",en:"Find practical answers on searching for, comparing and listing Québec properties.",zh:"了解在魁北克查找、比较和发布房源时的常见问题。"};
export const faqLabel = {fr:"Questions fréquentes",en:"Frequently asked questions",zh:"常见问题"};
