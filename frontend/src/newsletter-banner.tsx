import {trackEngagement} from './lib/traffic-metrics';
import {useEffect, useRef, useState, type FormEvent} from 'react';
import {ArrowRight, BellRing, Check, Mail, X} from 'lucide-react';
import type {Language} from './seller-copy';
import {newsletterCopy} from './newsletter-copy';
import {newsletterSuppressed, suppressNewsletter} from './lib/newsletter-session';
import {trackNewsletterEvent} from './lib/google-ads-measurement.mjs';
import {homePath} from './seo';
import {NewsletterPhoto} from './newsletter-photo';
import type {NewsletterSender} from './lib/newsletter-api';
import './newsletter-banner.css';

export type NewsletterSignup = {
  email: string;
  language: Language;
  consent: true;
  sourceWebsite: string;
  page: string;
  source: 'buyer_banner';
};
export type NewsletterSubscriptionResult =
  | {subscribed: true}
  | {status: 'pending' | 'already-subscribed' | 'unavailable' | 'error'};
export type NewsletterSubscribe = (signup: NewsletterSignup) => Promise<NewsletterSubscriptionResult>;

type SignupState = 'idle' | 'invalid' | 'consent-required' | 'submitting' | 'pending' | 'success' | 'already-subscribed' | 'unavailable' | 'error';
export type NewsletterPreviewState = Exclude<SignupState, 'consent-required'> | 'focused';

function visible(element: Element) {
  const box = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  return box.width > 0 && box.height > 0 && style.visibility !== 'hidden' && style.display !== 'none';
}

export function newsletterBlocked(card: HTMLElement | null) {
  if (document.visibilityState !== 'visible') return true;
  const focused = document.activeElement;
  if (focused && !card?.contains(focused) && focused.matches('input,textarea,select,[contenteditable="true"],form button')) return true;
  return [...document.querySelectorAll('dialog[open],[aria-modal="true"],[role="dialog"],[data-cookie-banner],[data-promotional-banner],.resources-menu[open],.main-nav.is-open,.property-contact-mobile,.compare-bar')]
    .some(node => node !== card && visible(node));
}

export function NewsletterBanner({
  lang, eligible, subscribe, previewState, sender,
}: {lang: Language; eligible: boolean; subscribe?: NewsletterSubscribe; previewState?: NewsletterPreviewState; sender?:NewsletterSender}) {
  const preview = import.meta.env.DEV ? previewState : undefined;
  const copy = newsletterCopy[lang];
  const card = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const checkbox = useRef<HTMLInputElement>(null);
  const receipt = useRef<HTMLHeadingElement>(null);
  const viewed = useRef(false);
  const inflight = useRef(false);
  const dismissing = useRef(false);
  const [blocked, setBlocked] = useState(true);
  const [closing, setClosing] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [email, setEmail] = useState(preview === 'invalid' ? 'bonjour@' : '');
  const [consent, setConsent] = useState(preview === 'submitting');
  const [state, setState] = useState<SignupState>(preview === 'focused' ? 'idle' : preview ?? 'idle');
  const [busyLabel, setBusyLabel] = useState(false);
  const show = eligible && !blocked && !dismissed;
  const complete = state === 'success' || state === 'pending' || state === 'already-subscribed';

  const track = (event: Parameters<typeof trackNewsletterEvent>[0]) => {
    if (!preview) trackNewsletterEvent(event, lang);
  };

  useEffect(() => {
    const check = () => setBlocked(!preview && (newsletterBlocked(card.current)
      || (!dismissing.current && state !== 'success' && newsletterSuppressed())));
    check();
    const timer = setInterval(check, 500);
    document.addEventListener('focusin', check);
    document.addEventListener('visibilitychange', check);
    window.addEventListener('storage', check);
    return () => {
      clearInterval(timer);
      document.removeEventListener('focusin', check);
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('storage', check);
    };
  }, [state, preview]);

  useEffect(() => {
    if (state !== 'submitting') { setBusyLabel(false); return; }
    const timer = setTimeout(() => setBusyLabel(true), 180);
    return () => clearTimeout(timer);
  }, [state]);

  useEffect(() => {
    const dialog = card.current;
    if (!show || !dialog) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog.showModal();
    const initialFocus = preview === 'focused' ? input.current : dialog.querySelector<HTMLButtonElement>('.newsletter-close');
    initialFocus?.focus({preventScroll: true});

    const root = document.documentElement;
    const {overflow, scrollbarGutter} = root.style;
    root.style.scrollbarGutter = 'stable';
    root.style.overflow = 'hidden';
    const viewport = window.visualViewport;
    const resize = () => {
      const height = viewport?.height || innerHeight;
      dialog.style.setProperty('--newsletter-viewport-height', height + 'px');
      dialog.style.setProperty('--newsletter-viewport-top', (viewport?.offsetTop || 0) + 'px');
      dialog.dataset.compact = String(height < 560);
    };
    resize();
    viewport?.addEventListener('resize', resize);
    viewport?.addEventListener('scroll', resize);

    return () => {
      viewport?.removeEventListener('resize', resize);
      viewport?.removeEventListener('scroll', resize);
      if (dialog.open) dialog.close();
      root.style.overflow = overflow;
      root.style.scrollbarGutter = scrollbarGutter;
      if (previous?.isConnected && (document.activeElement === document.body || dialog.contains(document.activeElement))) {
        previous.focus({preventScroll: true});
      }
    };
  }, [show, preview]);

  useEffect(() => {
    if (!closing) return;
    const timer = setTimeout(() => setDismissed(true), window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 220);
    return () => clearTimeout(timer);
  }, [closing]);

  useEffect(() => {
    if (show && !viewed.current) {
      viewed.current = true;
      if (!preview) trackNewsletterEvent('newsletter_banner_view', lang);
    }
  }, [show, lang, preview]);

  useEffect(() => {
    if (show && complete) receipt.current?.focus({preventScroll: true});
  }, [show, complete]);

  function dismiss() {
    if (dismissing.current) return;
    dismissing.current = true;
    if (!preview && state !== 'success') suppressNewsletter();
    setClosing(true);
    track('newsletter_banner_dismiss');
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inflight.current || state === 'submitting' || dismissing.current) return;
    if (!input.current?.validity.valid) {
      setState('invalid');
      input.current?.focus();
      return;
    }
    if (!consent) {
      setState('consent-required');
      checkbox.current?.focus();
      return;
    }

    track('newsletter_banner_submit');
    if(!preview&&subscribe)void trackEngagement('newsletter_signup_start');
    if (!subscribe || preview) {
      setState('unavailable');
      track('newsletter_banner_error');
      return;
    }

    inflight.current = true;
    setState('submitting');
    try {
      const result = await subscribe({
        email: email.trim().toLowerCase(), language: lang, consent: true,
        sourceWebsite: location.origin, page: location.pathname, source: 'buyer_banner',
      });
      if (result && 'subscribed' in result && result.subscribed === true) {
        suppressNewsletter(true);
        setState('success');
        setEmail('');
        track('newsletter_banner_success');
      } else if (result && 'status' in result && (result.status === 'pending' || result.status === 'already-subscribed')) {
        setState(result.status);
        setEmail('');
      } else {
        setState(result && 'status' in result && result.status === 'unavailable' ? 'unavailable' : 'error');
        track('newsletter_banner_error');
      }
    } catch {
      setState('error');
      track('newsletter_banner_error');
    } finally {
      inflight.current = false;
    }
  }

  if (dismissed) return null;
  const message = state === 'invalid' ? copy.invalid : state === 'consent-required' ? copy.consentRequired
    : state === 'error' ? copy.error : state === 'unavailable' ? copy.unavailable : '';
  const responseTitle = state === 'success' ? copy.success : state === 'pending' ? copy.pending : copy.already;
  const responseDetail = state === 'success' ? copy.confirmation : state === 'pending' ? copy.pendingDetail : copy.alreadyDetail;

  return (
    <dialog
      ref={card}
      className={`newsletter-banner${closing ? ' is-closing' : ''}`}
      lang={lang === 'zh' ? 'zh-Hans' : lang}
      data-promotional-banner
      aria-labelledby="newsletter-title"
      aria-describedby="newsletter-description"
      onCancel={event => {event.preventDefault(); dismiss();}}
      onClick={event => {
        if (event.target !== event.currentTarget) return;
        const box = event.currentTarget.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dismiss();
      }}
      onKeyDown={event => {
        if (event.key === 'Escape') {event.preventDefault(); event.stopPropagation(); dismiss();}
        if (event.key !== 'Tab') return;
        const focusable = event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), a[href]');
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first && last) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last && first) {
          event.preventDefault();
          first.focus();
        }
      }}
    >
      {show && <NewsletterPhoto />}
      <button type="button" className="newsletter-close" onClick={dismiss} aria-label={copy.dismiss}><X size={22} strokeWidth={1.5} aria-hidden="true" /></button>
      <div className="newsletter-content">
        <p className="newsletter-eyebrow"><BellRing size={22} strokeWidth={1.45} aria-hidden="true" />{copy.eyebrow}</p>
        {complete ? (
          <div className="newsletter-receipt" role="status">
            {state === 'success' ? <Check size={32} strokeWidth={1.45} aria-hidden="true" /> : <Mail size={32} strokeWidth={1.45} aria-hidden="true" />}
            <h2 id="newsletter-title" ref={receipt} tabIndex={-1}>{responseTitle}</h2>
            <p id="newsletter-description" className="newsletter-description">{responseDetail}</p>
          </div>
        ) : (
          <>
            <h2 id="newsletter-title"><span>{copy.titleStart}</span>{' '}<em>{copy.titleAccent}</em></h2>
            <p id="newsletter-description" className="newsletter-description">{copy.description}</p>
            <form onSubmit={submit} noValidate aria-busy={state === 'submitting'}>
              <label className="newsletter-email">
                <span>{copy.email}</span>
                <Mail size={20} strokeWidth={1.5} aria-hidden="true" />
                <input ref={input} type="email" autoComplete="email" inputMode="email" required maxLength={254}
                  placeholder={copy.email} value={email} aria-invalid={state === 'invalid' || undefined}
                  aria-describedby={state === 'invalid' ? 'newsletter-feedback' : undefined}
                  onChange={event => {setEmail(event.target.value); if (state !== 'submitting') setState('idle');}} />
              </label>
              {sender&&<p className="newsletter-micro">{sender.name} · {sender.mailingAddress} · {sender.email}</p>}
              <label className="newsletter-consent">
                <input ref={checkbox} type="checkbox" required checked={consent}
                  aria-invalid={state === 'consent-required' || undefined}
                  aria-describedby={state === 'consent-required' ? 'newsletter-feedback' : undefined}
                  onChange={event => {setConsent(event.target.checked); if (state === 'consent-required') setState('idle');}} />
                <span>{copy.consent}</span>
              </label>
              <button type="submit" className="newsletter-submit" disabled={state === 'submitting'}>
                {busyLabel || preview === 'submitting' ? copy.sending : copy.cta}
                <ArrowRight size={20} strokeWidth={1.7} aria-hidden="true" />
              </button>
              {message && <p id="newsletter-feedback" className="newsletter-feedback" role={state === 'unavailable' ? 'status' : 'alert'}>{message}</p>}
              <p className="newsletter-micro">{copy.micro}</p>
            </form>
          </>
        )}
        <a className="newsletter-privacy" href={homePath(lang) + '#privacy'}>{copy.privacy}</a>
      </div>
    </dialog>
  );
}
