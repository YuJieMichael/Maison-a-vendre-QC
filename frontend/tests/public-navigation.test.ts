// @vitest-environment jsdom
import {afterEach,describe,expect,it,vi} from 'vitest';
import {catalogueLocationChanged,inSiteHref,openInSite,replaceCatalogueLocation,returnToResults,scrollToPageStart} from '../src/lib/public-navigation';

function click(href:string,init:MouseEventInit={},attributes:Record<string,string>={}){
  document.body.innerHTML='';
  const anchor=document.createElement('a');anchor.href=href;
  for(const [name,value] of Object.entries(attributes))anchor.setAttribute(name,value);
  const inner=document.createElement('span');anchor.append(inner);document.body.append(anchor);
  const event=new MouseEvent('click',{bubbles:true,cancelable:true,button:0,...init});
  Object.defineProperty(event,'target',{value:inner});
  return event;
}

describe('in-site navigation',()=>{
  afterEach(()=>{document.body.innerHTML='';window.history.replaceState(null,'','/fr/proprietes/');vi.unstubAllGlobals();});
  it('follows public pages without a reload and keeps their query and fragment',()=>{
    window.history.replaceState(null,'','/fr/proprietes/');
    expect(inSiteHref(click('/fr/proprietes/100029/?transaction=rent'))).toBe('/fr/proprietes/100029/?transaction=rent');
    expect(inSiteHref(click('/en/proprietes/garderies/'))).toBe('/en/proprietes/garderies/');
    expect(inSiteHref(click('/zh/#recherches'))).toBe('/zh/#recherches');
  });
  it('returns from a property to its city results in place with the active sort',()=>{
    window.history.replaceState(null,'','/fr/proprietes/100029/');
    const city='/fr/proprietes/ville/montreal/?sort=price-asc';
    expect(inSiteHref(click(city))).toBe(city);
    expect(inSiteHref(click('/fr/proprietes/ville/MONTRÉAL/'))).toBeNull();
  });
  it('leaves new tabs, downloads, other sites, private paths and same-page fragments to the browser',()=>{
    window.history.replaceState(null,'','/fr/proprietes/100029/');
    expect(inSiteHref(click('/fr/proprietes/',{ctrlKey:true}))).toBeNull();
    expect(inSiteHref(click('/fr/proprietes/',{button:1}))).toBeNull();
    expect(inSiteHref(click('/fr/proprietes/',{},{target:'_blank'}))).toBeNull();
    expect(inSiteHref(click('/fr/proprietes/',{},{download:''}))).toBeNull();
    expect(inSiteHref(click('https://example.com/fr/proprietes/'))).toBeNull();
    expect(inSiteHref(click('/admin/'))).toBeNull();
    expect(inSiteHref(click('/fr/proprietes/100029/#acheter?listing=100029'))).toBeNull();
    const handled=click('/fr/proprietes/');handled.preventDefault();
    expect(inSiteHref(handled)).toBeNull();
  });
  it('goes back only if the listing was opened from those exact results',()=>{
    const results='/fr/proprietes/?q=Montr%C3%A9al';
    history.replaceState(null,'',results);
    openInSite('/fr/proprietes/100029/?q=Montr%C3%A9al');
    const back=vi.spyOn(history,'back').mockImplementation(()=>{});
    returnToResults(results);
    expect(back).toHaveBeenCalledOnce();
    back.mockRestore();
    history.replaceState(null,'','/fr/proprietes/100029/');
    returnToResults(results);
    expect(location.pathname+location.search).toBe(results);
  });
  it('navigates without saving an old scroll offset',()=>{
    window.history.replaceState(null,'','/fr/proprietes/');
    vi.stubGlobal('scrollY',840);
    const events:PopStateEvent[]=[];const listen=(event:PopStateEvent)=>events.push(event);
    addEventListener('popstate',listen);
    openInSite('/fr/proprietes/100029/');
    removeEventListener('popstate',listen);
    expect(location.pathname).toBe('/fr/proprietes/100029/');
    expect(events).toHaveLength(1);
    expect(history.state).toEqual({from:'/fr/proprietes/'});
  });
  it('starts ordinary routes at the top and honours intentional section links',()=>{
    const top=vi.spyOn(window,'scrollTo').mockImplementation(()=>{});
    const heading=document.createElement('h2');
    heading.id='locations';
    heading.scrollIntoView=vi.fn();
    document.body.append(heading);
    scrollToPageStart('#locations');
    expect(heading.scrollIntoView).toHaveBeenCalledOnce();
    expect(top).not.toHaveBeenCalled();
    scrollToPageStart('#acheter?listing=100029');
    expect(top).toHaveBeenCalledWith({top:0,left:0,behavior:'instant'});
    top.mockRestore();
  });
  it('signals filter changes separately from page navigation',()=>{
    const change=vi.fn();
    addEventListener(catalogueLocationChanged,change,{once:true});
    replaceCatalogueLocation('/fr/proprietes/?q=Laval');
    expect(change).toHaveBeenCalledOnce();
    expect(location.search).toBe('?q=Laval');
  });
});
