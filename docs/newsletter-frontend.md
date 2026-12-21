# Property alerts frontend

The property-alerts modal appears after 60 seconds in a visible tab when the Maison newsletter service reports that subscriptions are available. The clock survives internal navigation, and the modal waits for eligible public routes and for active forms, menus and dialogs to clear. Dismissal suppresses it for seven days. The first-month-free offer is still available through its embedded placements and listing flow.

The newsletter module, stylesheet and responsive AVIF image load only for an eligible visit after the service capability check. WebP is the fallback and loads through the picture element. The newsletter image is decorative and served from the site's own assets.

## Connecting the backend

The production gate uses the Maison newsletter Edge Function and accepts an optional `subscribe: NewsletterSubscribe` override for isolated testing. The form supplies the visitor's normalized email, language and explicit consent. The production adapter transmits those three fields and the signup action only. The service exposes the verified sender identity, mailing address and contact for display before consent.

| Adapter response | Frontend behaviour |
| --- | --- |
| `{subscribed: true}` | For an adapter that verifies completed subscription in the current session, confirms the subscription, clears the input and suppresses the modal. |
| `{status: 'pending'}` | Asks the visitor to check their inbox if confirmation is required. The production response is also used for existing subscriptions to protect their privacy. |
| `{status: 'already-subscribed'}` | Available to an isolated adapter with authorized subscriber context. The public production adapter uses the generic pending response. |
| `{status: 'unavailable'}` | Keeps the entered email in the form and reports the localized unavailable notice. |
| `{status: 'error'}` or rejected promise | Shows a retryable error and keeps the entered email in the form. |

The production double opt-in link opens a localized page that requires the visitor to explicitly confirm. Unsubscribe links remain valid even when signup is disabled. No email addresses are persisted in browser storage. Existing approved analytics count signup attempts without form values, and confirmed subscriptions are counted from the authoritative database transaction. Pending responses do not permanently suppress the modal.

The verified production sender settings and mail provider need to be configured before users can subscribe. See [newsletter consent setup](../supabase/docs/newsletter-consent.md).

## Development preview

Run the frontend dev server and open `/newsletter-preview.html?lang=fr&state=idle`. Use `fr`, `en` or `zh` for the language. Use `idle`, `focused`, `invalid`, `submitting`, `pending`, `success`, `already-subscribed`, `error` or `unavailable` for the state. The preview starts immediately and does not run analytics, send submissions, or change newsletter suppression. It is excluded from the production build.
