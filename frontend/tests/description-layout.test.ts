import {expect,it} from 'vitest';
import {descriptionBlocks} from '../src/description-layout';
import {propertyFeatureGroups} from '../src/property-feature-groups';
import {renderToStaticMarkup} from 'react-dom/server';
import {createElement} from 'react';
import {SpecializedLinks} from '../src/specialized-links';
it('preserves prices, decimals, numbered lists and qualifications',()=>{
 const text='Inclusions:\n- Four, 1 495 $/mois.\n1. Terrain de 1.23 acre, à confirmer.\nTexte non classé : permis sous réserve.';
 expect(descriptionBlocks(text).map(b=>b.text).join('\n')).toBe(text);
 expect(descriptionBlocks(text).map(b=>b.kind)).toEqual(['heading','bullet','number','paragraph']);
});
it('keeps every structured field in exactly one group, including unknown keys',()=>{
 const features=['year','inclusions','unknown'].map(key=>({key,label:{fr:key,en:key,zh:key},value:{fr:'1986',en:'1986',zh:'1986'}}));
 expect(propertyFeatureGroups(features,'fr').flatMap(g=>g.entries).sort((a,b)=>a.key.localeCompare(b.key))).toEqual([...features].sort((a,b)=>a.key.localeCompare(b.key)));
});
it.each(['fr','en','zh'] as const)('renders crawlable localized fallback links for %s',lang=>{
 const html=renderToStaticMarkup(createElement(SpecializedLinks,{lang}));
 expect(html.match(/<a /g)).toHaveLength(2);
 expect(html).toContain(`href="/${lang}/`);
 expect(html).not.toContain('target="_blank"');
});
