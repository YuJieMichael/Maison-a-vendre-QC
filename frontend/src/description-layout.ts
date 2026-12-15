import {createElement as h} from 'react';

export type DescriptionBlock = {kind:'paragraph'|'heading'|'bullet'|'number'; text:string};
/** Presentation only: retain every word, number and qualification; classify explicit formatting only. */
export function descriptionBlocks(text:string):DescriptionBlock[] {
  return text.replace(/\r\n?/g,'\n').split(/\n/).map(line=>line.trim()).filter(Boolean).flatMap<DescriptionBlock>(line=>{
    if (/^[-*•]\s+/.test(line)) return [{kind:'bullet' as const,text:line}];
    if (/^\d+[.)]\s+/.test(line)) return [{kind:'number' as const,text:line}];
    if (/^#{1,6}\s+/.test(line)) return [{kind:'heading' as const,text:line.replace(/^#{1,6}\s+/,'')}];
    if (line.length<90 && /[:：]$/.test(line)) return [{kind:'heading' as const,text:line}];
    // Split only at an explicit sentence boundary followed by an uppercase letter.
    const sentences=line.split(/(?<=[.!?。！？])\s+(?=[A-ZÀ-Ý])/u);
    const paragraphs:string[]=[];
    for(const sentence of sentences){
      if(!paragraphs.length || paragraphs[paragraphs.length-1].length>420) paragraphs.push(sentence);
      else paragraphs[paragraphs.length-1]+=' '+sentence;
    }
    return paragraphs.map(text=>({kind:'paragraph' as const,text}));
  });
}
export function DescriptionLayout({text}:{text:string}) {
  const blocks=descriptionBlocks(text);
  return h('div',{className:'editorial-description'},...blocks.map((block,index)=>
    h(block.kind==='heading'?'h3':'p',{key:index,className:block.kind==='bullet'||block.kind==='number'?'description-list-item':'publication-description'},block.text)));
}

