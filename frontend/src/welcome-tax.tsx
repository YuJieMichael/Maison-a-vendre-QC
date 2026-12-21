import {trackEngagement} from './lib/traffic-metrics';
import {useEffect, useId, useRef, useState} from 'react';
import {ArrowRight, Calculator, ChevronDown} from 'lucide-react';
import type {Language} from './seller-copy';
import type {Listing} from './listings-data';
import {cataloguePath, welcomeTaxPath} from './seo';
import {taxScaleForCity, welcomeTax, welcomeTaxYear, type TaxScale, type TaxYear} from './lib/welcome-tax';
import './welcome-tax.css';

export const welcomeTaxCopy = {
  en: {
    card: 'Estimated welcome tax', cardNote: (scale: TaxScale) => scale === 'provincial' ? 'Provincial minimum scale; this municipality may charge more above $500,000.' : `${scale === 'montreal' ? 'Montréal' : 'Québec City'} ${welcomeTaxYear} scale, based on the asking price.`,
    ask: 'How much is the welcome tax?', details: 'See the brackets', open: 'Open the calculator',
    title: 'Québec welcome tax calculator', intro: `Estimate the property transfer duties (“welcome tax”) a buyer pays to the municipality, with the 2026 and 2027 brackets for Montréal, Québec City and the provincial minimum.`,
    price: 'Tax base (CAD, whole dollars)', year: 'Transfer year', sources: 'Official sources', city: 'Municipality', cities: {montreal: 'Montréal', quebec: 'Québec City', provincial: 'Other municipality'},
    total: 'Estimated transfer duties', bracket: 'Bracket', rate: 'Rate', amount: 'Duties',
    notes: [
      'The tax base is the highest of the price paid, the consideration stipulated and the municipal assessment multiplied by the comparative factor.',
      'The municipality bills the duties after the sale is registered. Payment schedules vary by municipality. A tax base below $5,000 and certain other transfers, including some family transfers, are exempt. Some other exemptions may still incur a municipal supplementary duty.',
      'Outside Montréal and Québec City this uses the provincial minimum; many municipalities apply higher rates above $500,000. Confirm the amount with your notary.',
    ],
    browse: 'Browse properties for sale',
  },
  fr: {
    card: 'Taxe de bienvenue estimée', cardNote: (scale: TaxScale) => scale === 'provincial' ? 'Barème provincial minimal; cette municipalité peut exiger davantage au-delà de 500 000 $.' : `Barème ${welcomeTaxYear} de ${scale === 'montreal' ? 'Montréal' : 'la Ville de Québec'}, selon le prix demandé.`,
    ask: 'Combien coûte la taxe de bienvenue ?', details: 'Voir les tranches', open: 'Ouvrir le calculateur',
    title: 'Calculateur de taxe de bienvenue au Québec', intro: `Estimez les droits de mutation immobilière (« taxe de bienvenue ») que l’acheteur paie à la municipalité, avec les tranches 2026 et 2027 de Montréal, de la Ville de Québec et le barème provincial minimal.`,
    price: 'Base d’imposition (CAD, dollars entiers)', year:'Année du transfert', sources:'Sources officielles', city: 'Municipalité', cities: {montreal: 'Montréal', quebec: 'Ville de Québec', provincial: 'Autre municipalité'},
    total: 'Droits de mutation estimés', bracket: 'Tranche', rate: 'Taux', amount: 'Droits',
    notes: [
      'La base d’imposition est le plus élevé du prix payé, de la contrepartie stipulée et de l’évaluation municipale multipliée par le facteur comparatif.',
      'La municipalité facture les droits après l’inscription de la vente. Les échéances varient selon la municipalité. Une base d’imposition inférieure à 5 000 $ ainsi que certains autres transferts, dont certaines transmissions familiales, sont exonérés. Un droit supplétif municipal peut toutefois s’appliquer dans d’autres cas d’exonération.',
      'Hors de Montréal et de la Ville de Québec, le calcul utilise le barème provincial minimal; plusieurs municipalités appliquent des taux plus élevés au-delà de 500 000 $. Confirmez le montant avec votre notaire.',
    ],
    browse: 'Voir les propriétés à vendre',
  },
  zh: {
    card: '预估欢迎税', cardNote: (scale: TaxScale) => scale === 'provincial' ? '按全省最低税率估算；该市对 50 万加元以上部分可能收得更高。' : `按${scale === 'montreal' ? '蒙特利尔' : '魁北克市'} ${welcomeTaxYear} 年税率和挂牌价估算。`,
    ask: '欢迎税要交多少？', details: '查看分档明细', open: '打开计算器',
    title: '魁北克欢迎税计算器', intro: `估算买家向市政府缴纳的房产过户税（俗称“欢迎税”），使用蒙特利尔、魁北克市 2026 年和 2027 年分档税率和全省最低税率。`,
    price: '计税基数（整数加元）', year:'转让年份', sources:'官方资料', city: '所在城市', cities: {montreal: '蒙特利尔', quebec: '魁北克市', provincial: '其他城市'},
    total: '预估过户税', bracket: '价格区间', rate: '税率', amount: '税额',
    notes: [
      '计税基数取以下最高者：实际成交价、合同约定的对价、市政评估值乘以比较系数。',
      '交易登记后，市政府会发出过户税账单，缴款期限因城市而异。计税基数低于 5,000 加元的转让及部分其他转让（如某些家庭成员之间的转让）可免税。其他免税情形可能仍须缴纳市政补充税。',
      '蒙特利尔和魁北克市以外按全省最低税率计算；不少城市对 50 万加元以上部分税率更高。具体金额请向公证人确认。',
    ],
    browse: '浏览在售房源',
  },
};

const locale = (lang: Language) => lang === 'zh' ? 'zh-CN' : `${lang}-CA`;
const money = (value: number, lang: Language, cents = false) => new Intl.NumberFormat(locale(lang), {style: 'currency', currency: 'CAD', minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0}).format(value);
const percent = (rate: number, lang: Language) => new Intl.NumberFormat(locale(lang), {style: 'percent', maximumFractionDigits: 1}).format(rate);

function Brackets({base, scale, lang, year=welcomeTaxYear}: {base: number; scale: TaxScale; lang: Language; year?: TaxYear}) {
  const c = welcomeTaxCopy[lang];
  const {lines} = welcomeTax(base, scale, year);
  if(!lines.length)return null;
  return <table className="welcome-tax-table"><thead><tr><th scope="col">{c.bracket}</th><th scope="col">{c.rate}</th><th scope="col">{c.amount}</th></tr></thead>
    <tbody>{lines.map(line => <tr key={line.from}><td>{money(line.from, lang)} – {money(line.to, lang)}</td><td>{percent(line.rate, lang)}</td><td>{money(line.amount, lang, true)}</td></tr>)}</tbody></table>;
}

export function welcomeTaxHref(lang: Language, price: number, city: string) {
  return `${welcomeTaxPath(lang)}?prix=${Math.round(price)}&ville=${taxScaleForCity(city)}`;
}

/** A small box on sale listings that shows the estimate only when asked; rentals have no transfer duties. */
export function WelcomeTaxCard({item, lang}: {item: Listing; lang: Language}) {
  const c = welcomeTaxCopy[lang];
  const id = useId();
  const [open, setOpen] = useState(false);
  if (item.transaction === 'rent' || !(item.price > 0)) return null;
  const scale = taxScaleForCity(item.city);
  const {total} = welcomeTax(item.price, scale);
  return <section className="welcome-tax-card">
    <button type="button" className="welcome-tax-toggle" aria-expanded={open} aria-controls={id} onClick={() => {if(!open)void trackEngagement('calculator_use');setOpen(value => !value);}}><Calculator aria-hidden="true"/>{c.ask}<ChevronDown aria-hidden="true"/></button>
    {open && <div id={id} className="welcome-tax-body">
      <p className="welcome-tax-total"><span>{c.card}</span><strong>{money(total, lang)}</strong></p>
      <p className="welcome-tax-note">{c.cardNote(scale)}</p>
      <details><summary>{c.details}</summary><Brackets base={item.price} scale={scale} lang={lang}/></details>
      <a className="welcome-tax-link" href={welcomeTaxHref(lang, item.price, item.city)}>{c.open}<ArrowRight aria-hidden="true"/></a>
    </div>}
  </section>;
}

function readQuery(hash: string) {
  const params = new URLSearchParams(hash.split('?')[1] || '');
  const price = /^\d{1,10}$/.test(params.get('prix') || '') ? params.get('prix')! : '500000';
  const city = params.get('ville');
  return {price, year: (params.get('annee') === '2026' ? 2026 : params.get('annee') === '2027' ? 2027 : welcomeTaxYear) as TaxYear, scale: (city === 'montreal' || city === 'quebec' || city === 'provincial' ? city : 'montreal') as TaxScale};
}

export function WelcomeTaxPage({lang, hash}: {lang: Language; hash: string}) {
  const c = welcomeTaxCopy[lang];
  const id = useId();
  const initial = readQuery(hash);
  const [price, setPrice] = useState(initial.price);
  const [scale, setScale] = useState<TaxScale>(initial.scale);
  const [year, setYear] = useState<TaxYear>(initial.year);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus({preventScroll: true}); }, []);
  const base = Number(price) || 0;
  const {total} = welcomeTax(base, scale, year);
  return <div className="welcome-tax-page"><div className="welcome-tax-shell">
    <p className="eyebrow">2026–2027</p>
    <h1 ref={heading} tabIndex={-1}>{c.title}</h1>
    <p className="welcome-tax-intro">{c.intro}</p>
    <form className="welcome-tax-form" onChange={()=>void trackEngagement('calculator_use')} onSubmit={event => event.preventDefault()}>
      <label htmlFor={`${id}-price`}>{c.price}</label>
      <input id={`${id}-price`} inputMode="numeric" autoComplete="off" value={price ? new Intl.NumberFormat(locale(lang)).format(Number(price)) : ''} onChange={event => setPrice(event.target.value.replace(/\D/g, '').slice(0, 10))}/>
      <label htmlFor={`${id}-year`}>{c.year}</label>
      <select id={`${id}-year`} value={year} onChange={event=>setYear(Number(event.target.value) as TaxYear)}><option value={2026}>2026</option><option value={2027}>2027</option></select>
      <fieldset><legend>{c.city}</legend>{(['montreal', 'quebec', 'provincial'] as const).map(value =>
        <label key={value} className="welcome-tax-choice"><input type="radio" name={`${id}-city`} value={value} checked={scale === value} onChange={() => setScale(value)}/>{c.cities[value]}</label>)}
      </fieldset>
    </form>
    <div className="welcome-tax-result" aria-live="polite"><span>{c.total}</span><strong>{money(total, lang, true)}</strong></div>
    {base > 0 && <Brackets base={base} scale={scale} lang={lang} year={year}/>}
    <ul className="welcome-tax-notes">{c.notes.map(note => <li key={note}>{note}</li>)}</ul>
    <h2>{c.sources}</h2>
    <ul className="welcome-tax-notes">
      <li><a href="https://www.quebec.ca/gouvernement/gestion-municipale/finances-fiscalite-municipales/fiscalite/droits-mutations-immobilieres">Gouvernement du Québec</a></li>
      <li><a href={lang==='en'?'https://montreal.ca/en/articles/how-property-transfer-duties-are-calculated-9279':'https://montreal.ca/articles/comment-sont-calcules-les-droits-sur-les-mutations-immobilieres-9279'}>Ville de Montréal</a></li>
      <li><a href="https://www.ville.quebec.qc.ca/citoyens/taxes_evaluation/droits_mutation_immobiliere.aspx">Ville de Québec</a></li>
    </ul>
    <a className="welcome-tax-cta" href={cataloguePath(lang)}>{c.browse}<ArrowRight aria-hidden="true"/></a>
  </div></div>;
}
