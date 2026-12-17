import {useEffect,useState} from 'react';
import {createRoot,hydrateRoot} from 'react-dom/client';
import {HomeRentals} from './home-rentals';
import {selectFeaturedRentals} from './home-lifestyle';
import {usePublicListings} from './lib/public-listings';
import type {Language} from './seller-copy';
import type {Listing} from './listings-data';

function LiveRentals({lang,initial}: {lang:Language;initial:Listing[]}) {
  const live=usePublicListings();
  const [interactive,setInteractive]=useState(false);
  useEffect(()=>setInteractive(true),[]);
  // The first render must match the generated HTML even with a warm catalogue cache.
  const items=!interactive||live.loading?initial:selectFeaturedRentals(live.items);
  return <HomeRentals lang={lang} items={items} error={interactive&&live.error} interactive={interactive}/>;
}

export function attachHomeRentals(host: HTMLElement, lang: Language, initial: Listing[]) {
  const view=<LiveRentals lang={lang} initial={initial}/>;
  const root=host.hasChildNodes()?hydrateRoot(host,view):createRoot(host);
  if(!host.hasChildNodes())root.render(view);
  // The parent React root can remove the host during its own commit.
  return ()=>queueMicrotask(()=>root.unmount());
}
