import {Info} from 'lucide-react';
import {listingSearchPrice,type Listing,type Filters} from './listings-data';
import type {Language} from './seller-copy';

export const locale = (lang: Language) => lang === "zh" ? "zh-CN" : `${lang}-CA`;
export const money = (price: number, lang: Language) => new Intl.NumberFormat(locale(lang), { style: "currency", currency: "CAD", maximumFractionDigits: 0 }).format(price);
export const number = (value: number, lang: Language) => new Intl.NumberFormat(locale(lang)).format(value);


export function listingPrice(item:Listing,lang:Language,transaction?:Filters['transaction']){
  const month={fr:'/mois',en:'/month',zh:'/月'}[lang];
  const price=listingSearchPrice(item,transaction);
  if(price===null)return {en:'Price to confirm',fr:'Prix à confirmer',zh:'价格待确认'}[lang];
  return money(price,lang)+(transaction==='rent'||item.transaction==='rent'?month:'');
}
export function DemoNotice({ lang }: { lang: Language }) {
  return <p className="catalogue-notice"><Info aria-hidden="true" /><span>{({en:"Cards marked Example are fictional, with illustrative photos and prices. They are not offered for sale.",fr:"Les fiches portant la mention Exemple sont fictives : photos et prix illustratifs, sans offre de vente.",zh:"标有“示例”的房源为虚构展示，照片和价格仅供演示，并非真实在售。"})[lang]}</span></p>;
}

