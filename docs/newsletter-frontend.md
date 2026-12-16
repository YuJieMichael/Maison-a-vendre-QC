# Buyer newsletter frontend

The banner is frontend-only. No database migrations, subscriber storage, email delivery, or backend calls are included.

It appears after 60 seconds of visible-tab browsing, carries elapsed time across navigation, defers while forms or other promotions are active, and suppresses dismissal for seven days. Copy follows the current French, English or Simplified Chinese language. Fixed positioning does not move page content. The component and styles load only after the timer completes.

## Connecting the backend later

NewsletterBanner accepts a typed subscribe callback (NewsletterSubscribe in frontend/src/newsletter-banner.tsx). Pass the production adapter from NewsletterGate after implementing and testing the service. The payload includes normalized email, language, explicit consent, source and pathname; it excludes query strings and fragments. Return { subscribed: true } only after the server confirms a successful subscription. That result displays inline confirmation and suppresses the banner permanently on the device. Pending double-opt-in responses will need a separate pending state when that backend flow is chosen.

Without an adapter, the form validates but displays an honest unavailable message. It does not transmit or persist the entered email, simulate success, or suppress future invitations as though the visitor subscribed. Analytics record view, dismissal, attempted submit and error; success is reserved for a confirmed adapter response. Consent-aware analytics never receive form values.

Before accepting real subscriptions, add the verified legal sender identity and postal address beside the consent, update the privacy notice to match actual processing, and implement server validation, rate limits, spam protection, private subscriber storage, unsubscribe and delivery. These are intentionally deferred at the owner's request. No backend secrets or dependencies are needed for this frontend.
