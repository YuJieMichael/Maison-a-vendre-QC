# Property alerts frontend

The property-alerts modal appears after 60 seconds in a visible tab. The clock survives internal navigation, and the modal waits for eligible public routes and for active forms, menus and dialogs to clear. Dismissal suppresses it for seven days. The first-month-free offer is still available through its embedded placements and listing flow.

The newsletter module and stylesheet are lazy. The responsive AVIF photo is preloaded when a visible, eligible visit reaches 55 seconds. WebP is the fallback and loads through the picture element. The newsletter image is decorative and serves from the site's own assets.

## Connecting the backend

`NewsletterGate` accepts an optional `subscribe: NewsletterSubscribe` prop. Implement the adapter separately and pass it from the gate's caller. The form passes a normalized lowercase email, the visitor's language, explicit consent, `sourceWebsite` (the origin), `page` (the pathname, without query or hash) and `source: 'buyer_banner'`.

| Adapter response | Frontend behaviour |
| --- | --- |
| `{subscribed: true}` | Confirms the completed subscription, clears the input and permanently suppresses the modal on the device. Return this only after the service verifies a completed subscription. |
| `{status: 'pending'}` | Asks the visitor to check their inbox. Return this only when the service sent a confirmation email. |
| `{status: 'already-subscribed'}` | Shows that the address was already enrolled. |
| `{status: 'unavailable'}` | Shows the localized unavailable notice and keeps the entered email in the form. |
| `{status: 'error'}` or rejected promise | Shows a retryable error and keeps the entered email in the form. |

Pending and already-subscribed responses do not create a permanent browser suppression. Without an adapter, validation works and a valid submission displays the localized unavailable notice. The frontend has no subscription network calls or local email persistence. Existing consent-aware analytics keep view, dismiss, attempted submit, error and confirmed success events free of form values.

Before connecting delivery, supply the verified legal sender identity and postal address, update the privacy notice to match actual processing, and implement server validation, rate limiting, subscriber protection, confirmation and unsubscribe handling.

## Development preview

Run the frontend dev server and open `/newsletter-preview.html?lang=fr&state=idle`. Use `fr`, `en` or `zh` for the language. Use `idle`, `focused`, `invalid`, `submitting`, `pending`, `success`, `already-subscribed`, `error` or `unavailable` for the state. The preview starts immediately and does not run analytics, send submissions, or change newsletter suppression. It is excluded from the production build.
