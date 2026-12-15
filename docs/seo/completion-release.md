# SEO and GEO release checklist

The audit covers the local `seo/foundations-preview` branch. The working tree also contains earlier preview changes. Confirm the intended release scope before preparing a PR against current `origin/main`. Preserve the reviewed staging diff separately so the release can be reproduced.

## Before approving a merge

1. Review the PR against the current production branch. Record the intended commit, previous successful Cloudflare Worker deployment and version IDs, Worker routes and bindings, current sitemap counts, and which optional monitoring features are enabled. Verify that automatic Workers Builds deploys from `main`. Review any existing Supabase migrations in a separate release decision. The follow-up audit changes no database schema.
2. Install Node 24. Run the following from the repository root. The build includes TypeScript checking. The repository has no lint script.

   ```sh
   npm ci
   npm ci --prefix frontend
   npm test
   npm run build
   git -c core.whitespace=cr-at-eol diff --check
   ```

3. Install pinned audit tools into a scratch directory outside the repository. Point `SEO_TOOLS_DIR` to its absolute path and `SEO_CHROME_PATH` to Chrome. To compare two builds, preserve each build output independently and serve each local directory on a separate port. Keep the confirmed approval snapshot and its raw evidence.

   ```sh
   npm install --prefix ../seo-completion-evidence --no-save --no-package-lock miniflare@5.20261208.1 playwright-core@1.66.0 pngjs@7.0.0 pixelmatch@8.0.0 lighthouse@13.8.0
   node scripts/seo-verify-http.mjs
   node scripts/seo-verify-visual.mjs http://127.0.0.1:4175 http://127.0.0.1:4173 ../seo-completion-evidence/screenshots-release
   ```

4. Review the candidate reports. The local Worker test expects zero findings and sitemap parity with the independently enumerated eligible pages. The follow-up has 126 inventory and city URLs plus 84 Resources URLs. Counts can legitimately change with approved publications or removals. Review evidence in the [implementation matrix](completion-matrix.md), [HTTP validation](http-verification.json), and [visual comparison](visual-verification.json).
5. Record the performance exception before approving the release. The mobile lab runs show that resource priority and the account-page split do not bring primary pages within the 2.5-second LCP target. Broader changes to the shell and feature load paths would warrant separate regression checks. See the [performance report](completion-performance.md).

## Verify an approved deployment

1. Merge through the reviewed PR once its required checks pass. In Cloudflare Workers Builds, confirm that the build and deployed version correspond to the exact merge commit. Keep monitor application and the catalogue rebuild hook disabled until the checks below pass.
2. From a network outside the preview, request the primary site, both the canonical and legacy/www hosts, `/robots.txt`, `/sitemap-index.xml`, both child sitemaps, and the catalogue revision endpoint. Confirm canonical production HTML is indexable, previews carry `noindex`, and sitemap entries are indexable production canonicals. Verify stable redirects, alternate language and x-default targets, one active listing, one known withdrawn or missing listing, a category, a Resource, a clean campaign query and a filtered catalogue URL. Inspect the raw HTML and headers. Review the refreshed crawl output before any submissions.

   ```sh
   npm run seo:audit -- https://maisonavendreqc.ca ../seo-post-release-crawl
   npm run seo:monitor
   node scripts/seo-crawler-probes.mjs
   ```

3. Test seller form navigation and default transaction type, localized catalog and filters, property photos, Resources and FAQ, and account entry with a designated test account. Use a disposable test environment for any actual submission. Review consent-gated analytics with test traffic.
4. Compare the version and bot requests in Cloudflare Logs or Security Events. Use trustworthy bot verification and authorize any required firewall rule changes separately. The checked-in [anonymous observations](crawler-probes.json) only measure the public response to request headers and cannot validate verified bot IP or WAF routing.

## Activate monitoring after approval

1. Register a dedicated self-hosted GitHub Actions runner labeled `seo-monitor`. Set up the protected `seo-production` environment for `main`. Give the service account an encrypted, writable, absolute state directory outside the checkout and any public serving path. Set `SEO_MONITOR_STATE_DIR` in the protected environment. Configure Actions job failure notifications with the repository owner and keep the production monitor disabled until a read-only rehearsal has no unexpected findings.
2. Use the existing Search Console property. In Google Cloud, enable the Google Search Console API, configure the OAuth consent screen and issue an OAuth client. Complete an offline OAuth grant with the `https://www.googleapis.com/auth/webmasters` scope under an authorized project identity. A full property user can review the reports. Use a property owner for initial sitemap activation and confirm the ability to submit in the chosen property. Put `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, and `GOOGLE_OAUTH_REFRESH_TOKEN` in protected environment secrets. Set `GSC_SITE` to `sc-domain:maisonavendreqc.ca` for the domain property, or to the exact verified URL-prefix property. [Search Console API](https://developers.google.com/webmaster-tools/v1/how-tos/authorizing) · [Search Console users and permissions](https://support.google.com/webmasters/answer/7687615)
3. If enabling IndexNow, generate a protocol-compatible key and set the same `INDEXNOW_KEY` in the deployed Worker and the monitor's protected secrets. The canonical site must return HTTP 200 and the exact plaintext value at the corresponding key file. Keep alternate preview hosts ineligible. Verify sitemap processing in Bing Webmaster Tools through the authorized property. [IndexNow protocol](https://www.indexnow.org/documentation?hl=en)
4. Start with a manual workflow dispatch on `main` after enabling the repository variable `SEO_MONITOR_ENABLED=true`. Review the private reports and runner logs before relying on the daily schedule at 10:17 UTC. The default daily inspection budget is 20, maximum 200. The crawl budget defaults to 500, maximum 5,000. Set lower values through `SEO_INSPECTION_BUDGET` and `SEO_CRAWL_BUDGET` if appropriate. Search results and queue status are separate.
5. For optional catalogue rebuilds, set `SEO_PUBLIC_CATALOGUE_URL` and `SEO_PUBLIC_CATALOGUE_KEY` using the existing HTTPS Supabase project and its public key. Set the restricted `SEO_DEPLOY_HOOK_URL` secret to the Workers Builds hook for `main`. Set `SEO_REBUILD_ENABLED=true` only after confirming the catalogue revision matches the live feed. The catalogue-only runs at minutes 7 and 37 UTC. Two matching observations of a change are required. Build time, cron delays and the six-hour request cooldown can extend publication or removal lag. The account can compare revisions first with `npm run seo:monitor -- --catalogue-only` without applying a change. [Workers Builds deploy hooks](https://developers.cloudflare.com/workers/ci-cd/builds/deploy-hooks/)

| Result | Expected response and action |
|---|---|
| Search Console access | The Sites API returns HTTP 200 and the permitted property role. Investigate 401 or 403 by checking OAuth scope, token and the exact property. |
| Sitemap | The API accepts 200 or 204. Confirm asynchronous processing and check warnings. |
| URL Inspection | HTTP 200 includes an index status verdict and canonicals where available. Compare the Google-selected canonical with the declared one. Review submitted URLs independently. |
| IndexNow | 200 means accepted. 202 is pending key validation. For 403, verify the exact canonical-host key file. For 422, check the request host and URL scope. |
| Retry and queues | HTTP 429 respects Retry-After. Persistent failures are recorded in private state for diagnosis. Only clear a failed job after verifying its fix. An inspection consumes daily budget when dispatched. |
| Rebuild | The hook success confirms a request. Confirm the deployed commit, public revision and representative pages. Recheck a known removed detail and sitemap membership. |

The observing interfaces, state files and failure paths are documented in the [operations runbook](operations.md).

## Required private evidence

- **Historical Search Console.** Use the confirmed production property and the dates of the original report. In **Indexing → Pages → Why pages aren't indexed**, open and export the URL Examples table as CSV for **Alternate page with proper canonical tag**, **Not found (404)**, **Excluded by ‘noindex’ tag**, **Page with redirect**, and **Crawled, currently not indexed**. Provide the original dated exports when available and export another current set. Keep each reason and date separate. Record the report counts and filter scope, including All known pages versus Submitted pages. Search Console can show sampled examples, so retain any fuller historical export. Also export current sitemap submission and processing information, and the Performance **Queries** and **Pages** tabs for Canada in Web search over the available comparison period. Inspection access for the exact production property is needed to classify the rows and confirm Google-selected canonicals. [Page indexing report](https://support.google.com/webmasters/answer/7440203)
- **Historical reconciliation.** Keep exports and reports outside version control. Run `node scripts/seo-reconcile-gsc.mjs /private/examples.csv /private/reconciliation.json alternate-canonical` once per bucket. Review unmatched URLs, fetch their current status and perform URL Inspection on actual examples. Keep intentional alternate canonicals, noindex utilities, legacy redirects and genuinely removed listings. Validate a Google issue only after confirming its cause was repaired at the deployed host.
- **Paid search and backlink evidence.** Provide dated Canadian exports of Ahrefs Site Explorer **Organic keywords** and **Top pages** for the site and benchmarks in the research report, and **Keywords Explorer** exports for the prioritized multilingual queries. Include keyword, location, best position, landing URL, volume, difficulty, CPC and estimated traffic. Export **Referring domains** and **Backlinks**, including first and last seen, new/lost status, source URL and domain, anchor, target URL, link attributes and domain metrics. Preserve the tool’s date and country filters. [Research and target URLs](completion-research.md)
- **Field performance and citations.** Provide read access to the site's Search Console Core Web Vitals or CrUX groups where available, and consented field monitoring for the seller workflow if measured. Record AI search product, account or localization settings, date, query, mention, cited URL and competing sources using the research protocol. The public crawler probes do not establish whether an AI product cites the site.

## Roll back

Pause the scheduler and rebuild hook using the two repository flags. Record the failure and implicated version. Roll the Worker back to the recorded previous deployment in Cloudflare and confirm it serves the primary host, robots and sitemaps, one current listing and an expected exclusion. Prepare a reviewed revert PR to bring `main` and the deployed version back into alignment. Preserve monitor state and database data. If a separately reviewed release included a migration, use that migration's rollback plan. Resume services only after verifying the rollback and reconciling sitemap and provider state. [Cloudflare Worker rollbacks](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/)
