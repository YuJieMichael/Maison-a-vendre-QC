import type {Listing,ListingFeature,ListingText} from '../listings-data';

// Staff-reviewed public copy is supported on submitted listings as well as imports.
// Do not spread the source record: private address/contact fields stay excluded.
export function parsePublishedCopy(value:unknown):Pick<Listing,'descriptionTranslations'|'features'> {
  if(!value||typeof value!=='object'||Array.isArray(value))throw Error('invalid published copy');
  const v=value as Record<string,unknown>;
  const translated=(value:unknown,max:number):ListingText=>{
    if(!value||typeof value!=='object'||Array.isArray(value))throw Error('invalid translations');
    const obj=value as Record<string,unknown>;
    for(const lang of ['fr','en','zh'])if(typeof obj[lang]!=='string'||!(obj[lang] as string).trim()||(obj[lang] as string).length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(obj[lang] as string))throw Error('invalid translations');
    return {fr:obj.fr as string,en:obj.en as string,zh:obj.zh as string};
  };
  let features:ListingFeature[]|undefined;
  if(v.features!==undefined){
    if(!Array.isArray(v.features)||v.features.length>60)throw Error('invalid features');
    features=v.features.map(f=>{
      if(!f||typeof f!=='object'||typeof f.key!=='string'||!f.key||f.key.length>100)throw Error('invalid feature');
      return {key:f.key,label:translated(f.label,150),value:translated(f.value,800)};
    });
    if(new Set(features.map(f=>f.key)).size!==features.length)throw Error('duplicate feature');
  }
  return {descriptionTranslations:v.descriptionTranslations===undefined?undefined:translated(v.descriptionTranslations,3000),features};
}
