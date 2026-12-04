import type {SeoLanguage} from './seo';

export const propertyDetailCopy = {
  en: {details: 'Detailed features',description: 'Full description',documents: 'Request property documents',intro: 'Ask the team which documents are available. Financial records and transaction documents are shared subject to review and any applicable confidentiality agreement.',message: 'I would like to request the available documents for this property.',needs: 'Documents or information you would like to review',submit: 'Send document request'},
  fr: {details: 'Caractéristiques détaillées',description: 'Description complète',documents: 'Demander le dossier',intro: 'Demandez à l’équipe quels documents sont disponibles. Les données financières et documents de transaction sont communiqués après vérification et, au besoin, une entente de confidentialité.',message: 'Je souhaite recevoir les documents disponibles pour cette propriété.',needs: 'Documents ou renseignements à consulter',submit: 'Envoyer ma demande de dossier'},
  zh: {details: '详细参数',description: '完整介绍',documents: '申请房源资料',intro: '可向团队申请现有资料。财务报表和交易文件经核实后提供，并按需要履行保密流程。',message: '我想申请这套房源现有的详细资料。',needs: '希望查阅的资料或需要了解的信息',submit: '发送资料申请'},
};

/** Keep a short, readable introduction; the complete public text remains in the details fold. */
export function compactPropertyDescription(text: string, lang: SeoLanguage): string {
  const value = text.replace(/\s+/g, ' ').trim();
  const limit = lang === 'zh' ? 150 : 420;
  const sentences = value.match(/.*?[。！？](?:\s*|$)|.*?[.!?](?=\s|$)(?:\s*|$)|.+$/gu) || [];
  let result = '';
  for (const sentence of sentences.slice(0, 2)) {
    if ((result + sentence).trim().length > limit) break;
    result += sentence;
  }
  if (result) return result.trim();
  if (value.length <= limit) return value;
  const fragment = value.slice(0, limit);
  const boundary = fragment.lastIndexOf(' ');
  return (lang !== 'zh' && boundary > limit - 40 ? fragment.slice(0, boundary) : fragment).trimEnd() + '…';
}
