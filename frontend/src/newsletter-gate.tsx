import {lazy, Suspense, useEffect, useState} from 'react';
import type {Language} from './seller-copy';
import type {NewsletterSubscribe} from './newsletter-banner';
import {newsletterSender,subscribeNewsletter,type NewsletterSender} from './lib/newsletter-api';
import {advanceNewsletterTime, newsletterDelay, newsletterSuppressed, readNewsletterTime, saveNewsletterTime} from './lib/newsletter-session';

const loadBanner = () => import('./newsletter-banner');
const Banner = lazy(() => loadBanner().then(module => ({default: module.NewsletterBanner})));
const photoLeadTime = 5_000;

export function NewsletterGate({lang, eligible, subscribe}: {lang: Language; eligible: boolean; subscribe?: NewsletterSubscribe}) {
  const [warm, setWarm] = useState(false);
  const [ready, setReady] = useState(false);
  const [sender,setSender]=useState<NewsletterSender|null>(null);
  const available=!!subscribe||!!sender;
  useEffect(()=>{
    if(!warm||!eligible||subscribe||newsletterSuppressed())return;
    let active=true;
    void newsletterSender().then(result=>{if(active)setSender(result);});
    return ()=>{active=false;};
  },[warm,eligible,subscribe]);

  useEffect(() => {
    if (newsletterSuppressed()) return;
    const initial = readNewsletterTime();
    if (initial === null) return;
    let elapsed = initial;
    let last = performance.now();
    let visible = document.visibilityState === 'visible';
    const tick = () => {
      const now = performance.now();
      elapsed = advanceNewsletterTime(elapsed, now - last, visible);
      last = now;
      visible = document.visibilityState === 'visible';
      if (!saveNewsletterTime(elapsed) || !visible || newsletterSuppressed()) return;
      if (elapsed >= newsletterDelay - photoLeadTime) setWarm(true);
      if (elapsed >= newsletterDelay) setReady(true);
    };
    tick();
    const timer = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', tick);
    window.addEventListener('pagehide', tick);
    return () => {
      tick();
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
      window.removeEventListener('pagehide', tick);
    };
  }, []);

  useEffect(() => {
    if (!warm || !eligible || !available || newsletterSuppressed() || document.visibilityState !== 'visible') return;
    void import('./newsletter-photo').then(module => {
      if (document.visibilityState === 'visible' && !newsletterSuppressed()) module.preloadNewsletterPhoto();
    }).catch(() => { /* The picture can still load when the modal opens. */ });
    void loadBanner().catch(() => { /* Let React handle module errors if the modal is opened. */ });
    if (lang !== 'zh') void document.fonts?.load('530 60px "Cormorant Garamond"').catch(() => {});
  }, [warm, eligible, lang,available]);

  return ready && eligible && available
    ? <Suspense fallback={null}><Banner lang={lang} eligible={eligible} subscribe={subscribe??subscribeNewsletter} sender={sender??undefined} /></Suspense>
    : null;
}
