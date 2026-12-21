// @vitest-environment jsdom
import {act} from 'react';
import {createRoot} from 'react-dom/client';
import {expect, it, vi} from 'vitest';
import {ResourcesMenu} from '../src/resources-menu';
import {resourceHubPath} from '../src/resource-articles';
import {faqPath} from '../src/faq-routes';
import {welcomeTaxPath} from '../src/seo';

it.each(['fr','en','zh'] as const)('renders separate direct links and identifies the active route (%s)', async lang => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  const original=location.pathname;
  const container=document.createElement('div');
  document.body.append(container);
  const root=createRoot(container);
  const navigate=vi.fn();
  const paths=[resourceHubPath(lang),faqPath(lang),welcomeTaxPath(lang)];
  try {
    for(const path of paths){
      history.replaceState(null,'',path);
      await act(async()=>root.render(<ResourcesMenu lang={lang} active onNavigate={navigate}/>));
      const links=[...container.querySelectorAll('a')];
      expect(links.map(link=>link.getAttribute('href'))).toEqual(paths);
      expect(container.querySelector('details')).toBeNull();
      expect(links.filter(link=>link.getAttribute('aria-current')==='page').map(link=>link.getAttribute('href'))).toEqual([path]);
      await act(async()=>links.find(link=>link.getAttribute('href')===path)!.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true})));
    }
    expect(navigate).toHaveBeenCalledTimes(3);
  } finally {
    history.replaceState(null,'',original);
    await act(async()=>root.unmount());container.remove();vi.unstubAllGlobals();
  }
});
