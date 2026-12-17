import {createElement as h} from 'react';
import type {SeoLanguage} from './seo.ts';

export type DescriptionBlock = {kind:'paragraph'|'heading'|'bullet'|'number'; text:string};
/** Presentation only: retain every word, number and qualification; classify explicit formatting only. */
export function descriptionBlocks(text:string):DescriptionBlock[] {
  return text.replace(/\r\n?/g,'\n').split(/\n/).map(line=>line.trim()).filter(Boolean).flatMap<DescriptionBlock>(line=>{
    if (/^[-*•]\s+/.test(line)) return [{kind:'bullet' as const,text:line}];
    if (/^\d+[.)]\s+/.test(line)) return [{kind:'number' as const,text:line}];
    if (/^#{1,6}\s+/.test(line)) return [{kind:'heading' as const,text:line.replace(/^#{1,6}\s+/,'')}];
    if (line.length<90 && /[:：]$/.test(line)) return [{kind:'heading' as const,text:line}];
    // Split only at an explicit sentence boundary followed by an uppercase letter.
    const sentences=line.split(/(?<=[。！？])(?=\S)|(?<=[.!?。！？])\s+(?=[A-ZÀ-Ý])/u);
    const paragraphs:string[]=[];
    for(const sentence of sentences){
      const previous=paragraphs.at(-1);
      if(!previous || previous.length+sentence.length>280) paragraphs.push(sentence);
      else paragraphs[paragraphs.length-1]+=(/[。！？]$/.test(previous)&&/^\p{Script=Han}/u.test(sentence)?'':' ')+sentence;
    }
    return paragraphs.map(text=>({kind:'paragraph' as const,text}));
  });
}
const editorialPhrases: Record<SeoLanguage, [RegExp,string][]> = {
  en: [
    [/\bThe (?:source|addendum) describes ((?:a|an|the) [^.!?]+)\./g,'The property offers $1.'],
    [/\bThe advertised shared amenities include /g,'Shared amenities include '],
    [/\bThe remarks identify nearby /g,'Nearby are '],
    [/\bThe (?:source|remarks) places? the property /g,'The property is '],
    [/\bThe public listing reports /g,'The listing includes '],
    [/\bThe listing is advertised as /g,'The listing is offered as '],
    [/\bThe primary bedroom is described with /g,'The primary bedroom has '],
    [/\bThe inclusions field states (?:that )?/g,'The inclusions specify '],
    [/\bThe offering is described as /g,'The proposed transaction is '],
  ],
  fr: [
    [/L’annonce décrit (un espace|une aire|un intérieur) /g,'Le logement offre $1 '],
    [/Les installations communes annoncées comprennent /g,'Les installations communes comprennent '],
    [/Le texte mentionne la proximité /g,'La propriété se trouve à proximité '],
    [/La rubrique de localisation énumère aussi /g,'Le secteur compte aussi des accès et services : '],
    [/Les inclusions annoncent la cession /g,'La transaction prévoit la cession '],
  ],
  zh: [
    [/原介绍说明采光明亮，带/g,'室内采光明亮，配有'],
    [/公开列出的公共设施包括/g,'公共设施包括'],
    [/房源介绍提到附近有/g,'附近有'],
    [/位置栏目还列有/g,'周边还有'],
  ],
};

export function propertyDescriptionText(text:string,lang:SeoLanguage) {
  return editorialPhrases[lang].reduce((copy,[pattern,value])=>copy.replace(pattern,value),text);
}

const editorialHeadings = [
  {pattern:/^(?:Shared amenities include|Les installations communes comprennent|公共设施包括)/i,heading:{en:'Shared amenities',fr:'Installations communes',zh:'公共设施'}},
  {pattern:/^(?:Nearby are|La propriété se trouve à proximité|附近有)/i,heading:{en:'Around the neighbourhood',fr:'Dans le quartier',zh:'周边生活'}},
  {pattern:/^(?:Appliances are included|Les électroménagers sont inclus|包含电器)/i,heading:{en:'What’s included',fr:'Ce qui est inclus',zh:'包含项目'}},
];

export function DescriptionLayout({text,lang}:{text:string;lang?:SeoLanguage}) {
  const blocks=descriptionBlocks(lang?propertyDescriptionText(text,lang):text);
  const used=new Set<string>();
  return h('div',{className:'editorial-description'},...blocks.flatMap((block,index)=>{
    const heading=lang&&block.kind==='paragraph'&&index>0&&blocks[index-1].kind!=='heading'
      ?editorialHeadings.find(entry=>entry.pattern.test(block.text))?.heading[lang]:undefined;
    const paragraph=h(block.kind==='heading'?'h3':'p',{key:index,className:block.kind==='bullet'||block.kind==='number'?'description-list-item':'publication-description'},block.text);
    if(!heading||used.has(heading))return [paragraph];
    used.add(heading);
    return [h('h3',{key:'heading-'+index},heading),paragraph];
  }));
}

