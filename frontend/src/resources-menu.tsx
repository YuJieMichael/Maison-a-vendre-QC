import {faqPath,faqLabel} from './faq-routes';
import {resourceHubPath} from './resource-articles';
import {welcomeTaxPath,welcomeTaxSeo} from './seo';
import type {Language} from './seller-copy';

const labels = {fr:'Ressources',en:'Resources',zh:'资源'};
const taxLabels = {fr:'Taxe de bienvenue',en:'Welcome tax',zh:'欢迎税'};

export function ResourcesMenu({lang,active,onNavigate}:{lang:Language;active:boolean;onNavigate:()=>void}){
  const faq = active && /\/faq\/?$/.test(location.pathname);
  const tax = active && location.pathname === welcomeTaxPath(lang);
  return <>
    <a href={resourceHubPath(lang)} aria-current={active && !faq && !tax ? 'page' : undefined} onClick={onNavigate}>{labels[lang]}</a>
    <a href={faqPath(lang)} aria-current={faq ? 'page' : undefined} title={faqLabel[lang]} onClick={onNavigate}>{lang==='zh' ? faqLabel[lang] : 'FAQ'}</a>
    <a href={welcomeTaxPath(lang)} aria-current={tax ? 'page' : undefined} title={welcomeTaxSeo[lang].heading} onClick={onNavigate}>{taxLabels[lang]}</a>
  </>;
}
