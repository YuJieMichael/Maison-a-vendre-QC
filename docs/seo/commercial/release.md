# Commercial release and activation

## Before merging

1. Confirm the intended changes in a reviewed PR against current `origin/main`. The working tree also contains earlier preview edits that need scope review. Record the previous Cloudflare Worker version, Worker route settings and optional monitor flags. The commercial expansion has no database migration, credential or new production service.
2. Run the [existing test and rollback checklist](../completion-release.md). In addition to the two previous sitemaps, expect `/commercial-sitemap.xml` in the sitemap index. Confirm every commercial URL in the reviewed build against its current inventory. This snapshot contains 69 new and 279 total eligible URLs. The count can change when listings are withdrawn or published.
3. Use the noindex private preview for approval. The FAQ question **Comment savoir si l’immeuble est inclus dans l’achat d’un commerce?** is the anchor for the new hub. Test it along with the seller and buyer links and printable guides. Inspect current names and titles in English, French and Simplified Chinese. Dedicated native-language or industry review still adds confidence before publishing new regulated material.
4. Review the remaining legacy performance variance. New commercial pages intentionally avoid the marketplace JavaScript entry. Existing homepage and seller-form mobile LCP remain outside the 2.5-second objective in lab simulations.

## Local repeatable evidence

Use the same Node 24 and pinned audit tools as the prior [release guide](../completion-release.md). Set `SEO_COMMERCIAL_REPORT` to an absolute private temporary manifest path before building. Set `SEO_TOOLS_DIR` and `SEO_CHROME_PATH` for the two browser comparisons. For the exact visual comparison, serve a saved pre-expansion build separately from the candidate.

```sh
npm ci
npm ci --prefix frontend
npm test
npm run build
git -c core.whitespace=cr-at-eol diff --check
node scripts/seo-verify-http.mjs ../seo-completion-evidence/commercial-http.json
node scripts/seo-verify-commercial-browser.mjs http://127.0.0.1:4173 ../seo-completion-evidence/commercial-screenshots
node scripts/seo-verify-visual.mjs http://127.0.0.1:4176 http://127.0.0.1:4173 ../seo-completion-evidence/commercial-regression
node scripts/seo-benchmark-commercial.mjs docs/seo/commercial/scalability.json
node scripts/seo-commercial-evidence.mjs ../seo-completion-evidence/commercial-build-manifest.json ../seo-completion-evidence/commercial-http.json
```

The inventory report reads the public Supabase data using the existing frontend publishable configuration. It reports aggregate geography and avoids exporting confidential listing details. New page selection only reads the same published snapshot used for the rest of the static build. English, French and Simplified Chinese follow the existing `en-CA`, `fr-CA`, `zh-Hans` and French fallback rules.

## Commercial editorial and discovery operations

- Author an adequately differentiated page in the commercial definitions. Add visible related links, government or industry sources where relevant, and keep `updated` in sync with substantive authored changes. New Resources articles in the commercial types require a unique `review.commercialIntent` slug distinct from the landing registry. Keep drafts and confidential review documents in a private workspace. The historical generation service still needs its source and settings to verify unattended generation end to end.
- For current facts and regulatory subjects, read the primary sources against the precise purchase or operation scenario and obtain the applicable review. For restaurant, childcare and hotel operating data, keep descriptions limited to facts genuinely published or aggregate examples with their basis.
- New eligible routes enter the commercial XML sitemap and the existing discovery queue. Authored dates supply meaningful `lastmod`. The monitor also fingerprints visible content and detects current listing changes even when a dependable per-listing modification date is unavailable. The optional catalogue revision watcher can trigger a rebuild after verified inventory changes. Between builds a changed property can still appear in a static collection, so review the existing detail availability guard before turning on the watcher.
- A commercial collection that drops below its gate leaves the sitemap and related recommendations. Its public URL returns a useful noindex explanation and still offers a supported enquiry or browse path. The scheduler verifies the expected exclusion, records it for Search Console inspection, and skips IndexNow for these noindex documents. Actual HTTP 404 or 410 removals follow the existing provider workflow.

## After explicit deployment approval

1. Confirm the merge commit matches the actual deployed Cloudflare Worker version. Verify the new sitemap and all three children, the production robots file and header rules, the FAQ link, localized variants, real restaurant listing detail, a missing commercial path and both tools. Run `npm run seo:audit -- https://maisonavendreqc.ca ../commercial-post-release-crawl` and compare the live paths, statuses and canonicals with the reviewed reports.
2. Run the Search Console and Bing activation steps from the [operations runbook](../operations.md) and [existing release guide](../completion-release.md). Set exact verified property access, OAuth secrets, IndexNow key and protected runner state. Run a read-only rehearsal before enabling scheduled application. Observe actual processing and test the authorized recipient’s job failure notifications. Use Cloudflare Security Events and bot logs for verified provider traffic. Public probe user-agent strings alone cannot establish verified network access.
3. The original Search Console totals are 146 alternate canonical URLs, 30 missing URLs, 14 noindex URLs, one redirect and four crawled but not indexed. Individual historical outcomes are unresolved without their actual dated URL Examples exports and current URL Inspection access. Run `node scripts/seo-reconcile-gsc.mjs /private/examples.csv /private/result.json alternate-canonical docs/seo/commercial/http-verification.json` with the relevant bucket label for each file. See the five required export buckets and exact permissions in the [original reconciliation instructions](../completion-release.md#required-private-evidence). Marketing performance also needs paid competitor exports, actual indexing status, field Web Vitals and authorized analytics access.
4. Verify the 27 candidate backlink destinations return HTTP 200 at their canonical production URLs before using them in outreach. No placements or messages are part of this release.

## Rollback

Disable the monitor and rebuild repository flags before a rollback. Restore the recorded Worker version and confirm the previous canonical site, redirects, robots and previous sitemap children. Align `main` through the reviewed revert PR. Keep persistent monitoring data and catalogue data. Reconcile any commercial pages already inspected or submitted against the restored HTTP responses. Re-enable integrations only after verifying the restored deployment and private reports.
