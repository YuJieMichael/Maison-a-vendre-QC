import {expect,it} from 'vitest';
import {descriptionBlocks,propertyDescriptionText} from '../src/description-layout';
import {detailFeatures,propertyFeatureGroups,roomCount,roomDimensions} from '../src/property-feature-groups';
import {viewingLabel,propertyEnquiryHref} from '../src/property-actions';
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
it.each(['fr','en','zh'] as const)('links both specialist sites to their verified localized routes in %s',lang=>{
 const html=renderToStaticMarkup(createElement(SpecializedLinks,{lang}));
 expect(html.match(/<a /g)).toHaveLength(2);
 expect(html).toContain('href="https://motelavendre.ca/'+lang+'/" target="_blank" rel="noopener"');
 expect(html).toContain('href="https://garderieavendreqc.ca/'+lang+'/" target="_blank" rel="noopener"');
 expect(html.match(/target="_blank"/g)).toHaveLength(2);
});
it('edits known source phrasing without dropping numbers or disclosure language',()=>{
  const original='The source describes a private balcony. The sale is without legal warranty. Buyers must verify the 7,793 sq. ft. area.';
  expect(propertyDescriptionText(original,'en')).toBe('The property offers a private balcony. The sale is without legal warranty. Buyers must verify the 7,793 sq. ft. area.');
  expect(propertyDescriptionText(original,'zh')).toBe(original);
});
it('uses a total room count only as a statistic and preserves published dimensions verbatim',()=>{
  const sources=[
    {key:'rooms',label:{fr:'Pièces',en:'Rooms',zh:'房间'},value:{fr:'2 pièces',en:'2 rooms',zh:'2间房'}},
    {key:'roomDimensions',label:{fr:'Dimensions',en:'Dimensions',zh:'尺寸'},value:{fr:'Cuisine : 12 pi × 9 pi',en:'Kitchen: 12 ft × 9 ft',zh:'厨房：12 英尺 × 9 英尺'}},
    {key:'year',label:{fr:'Construction',en:'Year built',zh:'建造年份'},value:{fr:'À confirmer',en:'To confirm',zh:'待确认'}},
  ];
  expect(roomCount(sources,'en')).toBe(2);
  expect(detailFeatures(sources,'en').map(feature=>feature.key)).toEqual(['roomDimensions']);
  expect(roomDimensions(sources[1].value.fr)).toEqual([{room:'Cuisine',dimensions:'12 pi × 9 pi'}]);
  expect(roomDimensions('Kitchen: see the sketch')).toEqual([]);
});
it('keeps land and business viewing actions on the existing route',()=>{
  expect(viewingLabel('en','land')).toBe('Request a site visit');
  expect(viewingLabel('zh','condo')).toBe('预约看房');
  expect(propertyEnquiryHref('100024','viewing','final')).toBe('#acheter?listing=100024&intent=viewing&placement=final');
});
