// @vitest-environment jsdom
import {act} from 'react';
import {createRoot} from 'react-dom/client';
import {expect,it} from 'vitest';
import {PropertyDetails,PropertyDocumentRequest} from '../src/property-details';
import {DescriptionLayout} from '../src/description-layout';
import {compactPropertyDescription} from '../src/property-detail-copy';
import type {Listing} from '../src/listings-data';

it('keeps a readable introduction with decimals and preserves the complete public description without an accordion',async()=>{
  const description='A motel near Québec. It includes a 1.23 acre lot. Built in 1986 with extensive parking.';
  expect(compactPropertyDescription(description,'en')).toBe('A motel near Québec. It includes a 1.23 acre lot.');
  const item={id:'test',reference:'100021',real:true,description,features:[
    {key:'guestRooms',label:{en:'Rooms'},value:{en:'17'}},
    {key:'parking',label:{en:'Parking'},value:{en:'To confirm'}},
    {key:'year',label:{en:'Year built'},value:{en:'1986'}},
  ]} as unknown as Listing;
  Object.assign(globalThis,{IS_REACT_ACT_ENVIRONMENT:true});
  const host=document.createElement('div'),root=createRoot(host);
  try{
    await act(async()=>root.render(<><DescriptionLayout text={description}/><PropertyDetails item={item} lang="en" facts={[]}/><PropertyDocumentRequest item={item} lang="en"/></>));
    expect(host.querySelector('details')).toBeNull();
    expect(host.querySelector('.editorial-description')?.textContent).toContain(description);
    expect(host.querySelector('dl')?.textContent).toBe('Year built1986');
    expect(host.querySelector('a')?.getAttribute('href')).toBe('#acheter?listing=100021&intent=documents');
  }finally{await act(async()=>root.unmount());}
});
