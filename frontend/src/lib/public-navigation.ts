import {flushSync} from 'react-dom';
import {validCitySlug} from '../seo';

// Public pages are one app: in-site links swap the page without a reload,
// and Back returns to the list where the visitor left it.
const publicRoute=/^\/(?:en|fr|zh)\/(?:proprietes\/(?:ville\/([^/]+)\/|[^/]+\/)?|taxe-de-bienvenue\/)?$/;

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
 * listing's Back to results link can restore the exact previous result list.
 */
export function openInSite(href:string){
  const from=location.pathname+location.search+location.hash;
  history.replaceState({...(history.state??{}),scrollY:window.scrollY},'');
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

/** The scroll position saved for the history entry being returned to. */
export function savedScroll(event:Event):number|null {
  const value=(event as PopStateEvent).state?.scrollY;
  return typeof value==='number'&&Number.isFinite(value)?value:null;
}
