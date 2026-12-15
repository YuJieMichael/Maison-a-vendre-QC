# SEO and GEO completion matrix

This is an audit of the unpublished preview against the 41 sections of the original brief. Technical eligibility, Google coverage, and live production operation have separate evidence.

The [commercial expansion handover](commercial/README.md) updates coverage after this snapshot. It independently verified 279 eligible site URLs, with 69 new commercial pages across three languages. For the master sections on metadata and sourcing, crawl policy, publishing, geographic architecture, schema, conversion, practical tools, external authority and performance, use that expansion's evidence alongside the original records below. Platform activation and previously stated external data dependencies remain pending.

**V** Fully implemented and verified · **P** Partially implemented · **U** Implemented but unverified · **C** Pending external credentials · **D** Pending production deployment · **N** Not implemented · **NA** Not applicable.

| Original section and requirement | Status | Evidence or remaining dependency |
|---|---|---|
| 1. Technical SEO, GEO, content infrastructure and organic acquisition execution | P | The preview includes route, content, discovery and monitoring implementations. Provider activation and field outcomes are separate. |
| 2. Preserve approved layout, typography, colors, images, links, navigation, forms, content and interactions | P | The seller guide uses the existing article design. One new link appears in the existing preparation FAQ answer. The browser comparison covers the follow-up baseline. The original pre-SEO screenshot buffers are unavailable. |
| 2. Prevent hidden copy, cloaking and crawler-only pages | V | Raw built HTML renders the public seller guide. Policy changes are metadata, HTTP responses and link targets. |
| 3. Inspect the business, repository, users, categories, locales, data, offer and deployment | V | The build uses the public catalogue and three actual locales. Offer copy is shared with the original seller workflow. Live production deployment remained read-only. |
| 3. Inspect every external service and generation process | P | Worker, server, migrations and existing workflow code were inspected. Historical article-generation source and authenticated hosting access are unavailable. |
| 4. Crawl and classify public routes, statuses, constraints, canonical, hreflang, metadata, links, depth and JSON-LD | V | [147-URL production baseline](production-baseline/inventory.json) and [independent build HTTP inventory](http-verification.json). |
| 4. Record verified Google-selected canonical, indexing status, impressions, clicks, CTR and position | C | The Google fields remain unknown until owner exports or authenticated access are available. |
| 5. Check legitimate alternates, wrong canonicals, not found, noindex, redirects and crawl/index gaps | V | Filter exclusions, localized canonicals, preview scope and nonexistent routes were exercised in the actual local Worker. |
| 5. Resolve the historical 146 alternates, 30 not found, 14 noindex, one redirect and four crawled/unindexed URLs | C | Individual Search Console URLs and current records required. Counts cannot identify histories or causes. |
| 5. Verify improvement in actual Google coverage | D | Compare post-deploy inspection and provider exports separately from preview eligibility. |
| 6. French, English and Simplified Chinese research spanning residential, rental, private seller, commercial, location and research intent | P | [305 candidates in 42 topic groups](keyword-candidates.json). Topic evidence and source examples are available. Exact-query demand and SERP locations are unverified. |
| 6. Volume, CPC, difficulty, competitors, actual ranks, keyword variants and SERP features | C | Paid data and GSC unavailable. See required exports in [release verification](completion-release.md). |
| 7. Reproducible keyword opportunity prioritization and backlog | V | The original weighted model records unknown inputs. The expanded map adds prioritized user intents and placement decisions. |
| 7. Proven conversion, demand, feasibility and competitive-gap ratings | P | Business-value prioritization is qualitative. Revenue, competition measurements and demand require external datasets. |
| 8. Compare actual competitors, their geography, property categories, tools, content relationships and gaps | P | [Research evidence](completion-research.md) compares live public sources. Competitor traffic, AI citation share and structured-data coverage remain incomplete. |
| 8. Competitor rankings, links, lost referring domains and traffic | C | Ahrefs exports and AI benchmarking access are required. |
| 9. Map one canonical target per intent, preserve established URLs and avoid thin combinations | V | [Keyword-to-URL data](keyword-candidates.json) groups natural query wording. Route gate and filter policy preserve existing paths. |
| 9. Identify organic cannibalization and quantify query ownership | C | Search Console page-by-query data is required. |
| 10. Geography and category architecture, original localized relevance, inventory guard and discovery | V | Three eligible cities require an approved slug and enough real inventory. Four category pages retain specialized guidance. The build provides static inbound discovery. |
| 10. Expand to additional regional, municipal and transaction/category pages | P | Research matrix marks candidates whose inventory or original value is insufficient. No mass cross-products were created. |
| 11. Dedicated owner checklist, searchable seller information, actual submission CTA and accurate free-period terms | V | Three canonical seller guide editions link to the existing form and terms and are discovered from the existing FAQ. |
| 11. Independent seller content for each possible topic | P | Guides cover seller preparation and multiple property types. Legal, financing and documentation gaps need qualified review. |
| 12. Correct HTTP, HTML lang, self canonical, reciprocal hreflang, locale links, metadata and sitemap alternates | V | Independent HTTP checks across the actual build. French remains the default. |
| 12. Genuine content translations, image alt and localized entity language | P | Reviewed translations and existing alt text are used. Some owner text remains in its supplied language. Traditional Chinese is NA for the current editions. |
| 13. Central metadata, unique titles/descriptions, canonical, robots, social values, locale and fallback rules | V | SEO policy and build engine plus independent duplicate and canonical checks. |
| 13. Dedicated company information and buy/sell/rent metadata as applicable | P | Canonical categories, guides and site entities are covered. Form/query states remain excluded. A future dedicated transaction route needs its own substance. |
| 14. Organization and listing relationships, offers, factual data, articles, FAQ, breadcrumbs, privacy guards | V | JSON-LD checked against references, valid price/currency, privacy exclusions and image roles. Illustrations are excluded from listing schema and image sitemaps. |
| 14. Optional property detail schema and external validators | P | Address and photo fields use availability/privacy boundaries. Hosted rich-result and data-vocabulary validator results remain unverified. |
| 15. Static primary content, functional anchors, redirects, errors and separation from previews | V | Local Worker's HTTP test uses built files with no browser script execution. Hydrated checks cover the most important page families. |
| 15. CDN, verified bot access, latency, and content-fetch behavior in production | D | Public status observations are limited to the current live release. |
| 16. Sitemap index, children, canonical status, language and image XML, and excluded noncanonical routes | V | The HTTP validator independently inspects the disk inventory, sitemap set and every actual canonical response. |
| 16. Meaningful dates and timely hosted listing add/removal | P | Article dates use editorial data. Reliable material modification dates for listings and automatic production rebuild are open. |
| 17. Supported Sites, Sitemaps, Search Analytics and URL Inspection operations | V | Mocked protocols, public dry run and exact site property guards. Google Indexing API is NA for these pages. |
| 17. Durable queue, lock, quota, backoff, deduplication, fail-safe removals and manual inspection | V | Local suite and monitor changes cover persistent daily quota and provider isolation. |
| 17. Authenticated Search Console inspection and sitemap-processing validation | C | Verified production property and OAuth secret setup required. |
| 18. IndexNow ownership, notifications, statuses and retries | V | Runtime verifies host key path. Mock tests exercise 202/429 and lifecycle. |
| 18. Live IndexNow, Bing Webmaster Tools and real dashboard metrics | C | External production setup and Bing property permissions required. |
| 19. Production robots policy, training-bot opt out, crawlability and preview protection | V | Public index, robots and preview headers verified locally. Training policy is explicit for GPTBot. |
| 19. Verified crawler IPs and actual Cloudflare firewall/AI Crawl Control | D | Anonymous UA probes and local Worker evidence do not establish verified crawler-IP handling. |
| 20. Entity consistency, answer quality, factual attribution and GEO opportunities | P | Shared brand IDs, checklist and guide corpus. More primary source checking, original research and live AI validation remain. Optional llms.txt is NA. |
| 21. Buyer, seller, rental, hotel, daycare, commercial and geographic guides | P | Resource index and research map cover these segments. Specific original-value and review gaps remain documented. |
| 22. Draft isolation, approval, source and rights controls, translations, validation and duplicate handling | V | Resource gate and tests cover approved status, required artifacts, sensitive checks and duplicate passages. [Existing corpus triage](editorial-verification.json) flags review needs. |
| 22. Historical generation from keyword to final publication | N | The old generator, prompts, signed review records and execution history are unavailable. The release gate is independently tested. |
| 23. Original seller tool and layout | V | Localized publication checklist is a practical tool tied to the actual platform path. |
| 23. Additional tools, calculators, glossary and unique studies | P | Target map reserves these for viable user intent and source-backed maintenance. The old tax-tool redirect needs a separate product decision. |
| 24. Static discoverability and meaningful internal navigation | V | Inbound crawl graph validates canonicals; the FAQ links each seller edition. |
| 24. Historic inbound links, redirected targets and external link reclamation | P | Historical provider data missing. Legacy tax FAQ destination still redirects to the catalogue. |
| 25. Listing lifecycle, unpublished privacy, expiry and accurate HTTP result | V | Public revision feed, verified removals, optional exact visibility guard, clock/rebuild tests. |
| 25. Automatic hosted updates and timing | D | The configured Worker and scheduled rebuilt revision must be validated after release. |
| 26. Facets, invalid states, tracking and bounded crawl signals | V | Raw and hydrated filter metadata, canonical tracking probes, existing catalogue tests. |
| 27. Public media, lazy/eager loading, responsive sizes and illustration honesty | V | Existing responsive image variants; prioritized cover; generic image schema/sitemap corrected. |
| 27. Complete historic image rights, manual alt and image metadata validation | P | New releases require rights review. Historical claims need provenance records. |
| 28. LCP, CLS, INP, server, image and JS measurements | P | Lighthouse phase and network evidence in [release verification](completion-release.md). Good field p75 thresholds remain unverified. |
| 29. Trust signals, accurate company and document terms, disclosures and expertise | P | Public identity and contact, honest terms, provider relationship markup. Historical authorship, factual signoff and dedicated policy pages remain gaps. |
| 30. Realistic backlink prospects, reference sources, assets and personalized drafts | P | Research includes actionable examples and candidates. No outreach was sent or links purchased. |
| 30. Quantified referring domains, competitor and lost links | C | Requires provider exports. |
| 31. Local geographic relevance and brand data | P | Actual municipalities and credible provincial scope. Profile eligibility requires evidence of in-person business contact. |
| 32. Privacy-aware organic attribution, seller CTA/form/success and confirmed inquiry tracking | V | Consent and success tests plus known traffic counts. |
| 32. Dedicated search, saves, viewing, personalized and commercial conversion segmentation and outcomes | P | Existing events remain functional. Dedicated segmentation is incomplete. |
| 32. Live numbers and conversion quality | C | GA4 and platform metrics required. |
| 33. Protected scheduler, retries, state, alerts and dry-run behavior | V | Workflow and local tests, with separate daily search checks and optional half-hourly catalogue checks. |
| 33. Observed operation on the production runner | D | Enable protected secrets and schedule after authorization. |
| 34. Private reporting, health, discovery and technical segmentation | V | Build report and bounded monitor capture canonical, queue and inspection evidence. |
| 34. Fully populated ranking, backlink, conversion, geographic and field breakdowns | P | Provider data and applicable telemetry unavailable. |
| 35. Repeatable relevant multilingual GEO benchmark | V | [Research](completion-research.md) explains evidence classes and benchmark protocol. |
| 35. Actual measured citations, brand mentions, competitor share and referrals | C | Cross-product authorized benchmark data unavailable. |
| 36. Automated SEO, security-sensitive outputs, private crawl, redirect, locale and provider regression | V | Local HTTP, domain, database, build and targeted mocks. |
| 36. Required branch CI gate and observed hosted operation | D | A production PR and GitHub check settings are required for enforcement. |
| 37. Exact comparison across eight widths, language variants and representative routes | P | All 15 follow-up screenshots matched exactly. The original pre-SEO baseline buffers are unavailable. [Visual comparison](visual-verification.json) |
| 38. Authorization, public redaction, config secrets, quotas, spending and privacy | V | Worker, database tests and constrained monitoring cover implemented operations. |
| 38. Production authorization and secret placement | D | Owner release and provider setup needed. |
| 39. Ordered phases and current completion checklist | P | Historical work and this independent audit are traceable. External and deferred phases remain identified. |
| 40. All pre-release acceptance checks overall | P | Technical checks are complete for the tested build. Historical GSC, live activation, field performance and original pre-SEO pixel parity remain open. |
| 41. Technical audit, URL inventory, mapping, architecture, landing pages, locales, schema, sitemap, discovery, governance, operational and roadmap files | V | [Report index](README.md), matrix, HTTP inventory, keyword database, content evidence and release procedures. |
| 41. Current provider resolutions, backlink measurements, historical generator and observed production metrics | P | Items requiring external inputs are linked in the release guide, with status and why each remains open. |
