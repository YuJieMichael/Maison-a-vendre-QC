import {createRoot} from 'react-dom/client';
import {NewsletterBanner, type NewsletterPreviewState} from './newsletter-banner';
import type {Language} from './seller-copy';
import './styles.css';
import './premium-public.css';

if (import.meta.env.DEV) {
  const query = new URLSearchParams(location.search);
  const languages: Language[] = ['fr', 'en', 'zh'];
  const states: NewsletterPreviewState[] = ['idle', 'focused', 'invalid', 'submitting', 'pending', 'success', 'already-subscribed', 'error', 'unavailable'];
  const lang = languages.find(value => value === query.get('lang')) ?? 'fr';
  const state = states.find(value => value === query.get('state')) ?? 'idle';
  document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : lang;
  const render = () => createRoot(document.getElementById('newsletter-preview')!).render(<NewsletterBanner lang={lang} eligible previewState={state} />);
  if (lang === 'zh') render();
  else void document.fonts.load('530 60px "Cormorant Garamond"').then(render, render);
}
