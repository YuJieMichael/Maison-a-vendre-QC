import {flushSync} from 'react-dom';
import {validCitySlug} from '../seo';

// The property flow can switch public pages without a reload.
const publicRoute=/^\/(?:en|fr|zh)\/(?:proprietes\/(?:ville\/([^/]+)\/|[^/]+\/)?|taxe-de-bienvenue\/)?$/;
export const catalogueLocationChanged = 'catalogue-location-changed';

/** The in-site address a click should open without reloading, or null to let the browser handle it. */
export function inSiteHref(event:MouseEvent):string|null {
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return null;
  const anchor=(event.target as Element|null)?.closest?.('a[href]') as HTMLAnchorElement|null;
  if(!anchor||(anchor.target&&anchor.target!=='_self')||anchor.hasAttribute('download'))return null;
  const url=new URL(anchor.href,location.href);
  const route=publicRoute.exec(url.pathname);
  if(url.origin!==location.origin||!route||(route[1]&&!validCitySlug(route[1])))return null;
  // A fragment on the current page is already handled without a reload.
  if(url.pathname===location.pathname&&url.search===location.search&&url.hash)return null;
  return url.pathname+url.search+url.hash;
}

/**
 * Navigates inside the public site. Keep the source URL on the new entry so a
 * listing's Back to results link can reopen the exact filtered list.
 */
export function openInSite(href:string){
  const from=location.pathname+location.search+location.hash;
  if (href === from) { scrollToPageStart(); return; }
  history.pushState({from},'',href);
  flushSync(()=>dispatchEvent(new PopStateEvent('popstate',{state:null})));
}

/** Fall back to the normal results URL when a listing was opened directly. */
export function returnToResults(href:string){
  if(history.state?.from===href){
    history.back();
  }else{
    openInSite(href);
  }
}

export function replaceCatalogueLocation(href:string) {
  history.replaceState(history.state, '', href);
  dispatchEvent(new Event(catalogueLocationChanged));
}

export function scrollToPageStart(fragment = location.hash) {
  const target = fragment && document.getElementById(fragment.slice(1));
  if (target) target.scrollIntoView({block:'start',behavior:'instant'});
  else window.scrollTo({top:0,left:0,behavior:'instant'});
}
