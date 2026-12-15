// @vitest-environment jsdom
import {act} from 'react';
import {createRoot} from 'react-dom/client';
import {expect,it,vi} from 'vitest';
import {Resources} from '../src/resources';

it('keeps published resource cards available without waiting for another request',async()=>{
  Object.assign(globalThis,{IS_REACT_ACT_ENVIRONMENT:true});
  const seed=document.createElement('script');
  seed.id='resource-index-seed';seed.type='application/json';
  seed.textContent=JSON.stringify([{slug:'test-guide',date:'2026-12-10',editions:{fr:{title:'Guide publié',summary:'Description',imageAlt:'Photo',audience:'Acheteurs'}}}]);
  document.body.append(seed);
  const request=vi.fn();vi.stubGlobal('fetch',request);
  const host=document.createElement('div'),root=createRoot(host);
  try{
    await act(async()=>root.render(<Resources lang="fr" title="Ressources"/>));
    expect(host.querySelector('.resource-cards h3')?.textContent).toBe('Guide publié');
    expect(request).not.toHaveBeenCalled();
  }finally{await act(async()=>root.unmount());seed.remove();vi.unstubAllGlobals();}
});
