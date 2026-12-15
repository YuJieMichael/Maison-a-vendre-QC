# Seller offer popup

The popup uses the existing #publier submission flow. It waits for 10 seconds of eligible, focused, visible browsing, preserves elapsed time through navigation, and appears once per tab session. Its functional sessionStorage record contains only elapsed time and whether it appeared. Storage failures suppress the popup. Seller/admin/auth/legal pages, focused fields, visible dialogs, consent UI, open navigation and overlapping conversion controls suppress it. It uses a compact native dialog with a blurred backdrop, supports dismissal by close button, Escape or backdrop click, and respects reduced motion.

## Measurement setup

Set VITE_GOOGLE_ANALYTICS_TAG_ID to the site's GA4 G-… measurement ID in the deployment build environment. No GA4 destination is currently configured. Existing Google Ads conversions are preserved. Local preview does not send production measurement events.

The existing measurement preferences dialog explicitly describes offer interaction and completed submission measurement when GA4 is configured. Previously granted Ads-only consent does not grant the new analytics consent. Events are not queued or replayed after consent. DNT/GPC and declined consent prevent them.

Events: seller_popup_impression, seller_popup_dismissed, seller_popup_cta_clicked, seller_listing_submitted. Register popup_id, placement, language and submission_source as event-scoped custom dimensions as needed. Mark seller_listing_submitted as a key event. CTR is consented CTA event count / consented impression event count. Completion rate is submissions with submission_source=seller_popup / CTA event count. Attribution lasts 30 minutes in the same tab after a consented click and clears on submission. Rates represent measured visitors only.

A completed submission means the existing backend returned ok=true and a valid numeric reference; it does not mean editorial approval or publication. Request UUIDs deduplicate completion events; form answers, addresses, contact details and photos are not included in the custom event payload.

## Verification

591 Vitest tests pass, including popup timing/session/navigation/visibility, blockers, keyboard dismissal, consent/privacy gating, click attribution and successful/failed/malformed submission receipts. Three Resources static tests pass. Production TypeScript/build and existing SEO checks pass. All 128 baseline HTML pages match apart from bundle tags. The dialog does not shift the page layout and its submit link opens the existing listing form. No dependencies added. The existing model-viewer chunk-size warning remains.

Nothing has been pushed, merged or deployed. Live GA4 ingestion/reporting still needs the measurement ID and validation in the destination property after deployment.
