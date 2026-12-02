import {expect,it} from 'vitest';
import {parsePublishedCopy} from '../src/lib/published-copy';
const text={en:'Included',fr:'Inclus',zh:'包含'};
it('allows only reviewed multilingual copy fields and leaves ordinary submissions unchanged',()=>{
 expect(parsePublishedCopy({description:'Original'})).toEqual({descriptionTranslations:undefined,features:undefined});
 expect(parsePublishedCopy({descriptionTranslations:text,contact:'private',privateAddress:'private',source:{secret:'private'}})).toEqual({descriptionTranslations:text,features:undefined});
});
it('rejects incomplete and oversized translations and duplicate facts',()=>{
 expect(()=>parsePublishedCopy({descriptionTranslations:{fr:'Texte'}})).toThrow();
 expect(()=>parsePublishedCopy({descriptionTranslations:{...text,en:'x'.repeat(3001)}})).toThrow();
 expect(()=>parsePublishedCopy({descriptionTranslations:{...text,zh:'bad\u0000'}})).toThrow();
 const fact={key:'inclusions',label:text,value:text};
 expect(()=>parsePublishedCopy({features:[fact,fact]})).toThrow();
 expect(()=>parsePublishedCopy({features:[{...fact,value:{...text,en:'x'.repeat(801)}}]})).toThrow();
});
