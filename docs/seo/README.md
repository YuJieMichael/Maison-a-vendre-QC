# Search implementation and release record

Work is in the private preview on the seo/foundations-preview branch. Production was read for the baseline. The live site, Search Console, IndexNow and Cloudflare configuration received no writes during this work.

- [Commercial expansion handover and latest release evidence](commercial/README.md)

- [Final audit against all 41 sections](completion-matrix.md)
- [Independent HTTP verification of all 210 eligible preview pages](http-verification.json)
- [Lighthouse research and measured performance](completion-performance.md)
- [Deterministic browser comparison at eight widths](visual-verification.json)
- [Multilingual keyword research, GEO and outreach](completion-research.md)
- [Keyword candidates and mapped destinations](keyword-candidates.json)
- [Editorial inventory and quality signals](editorial-verification.json)
- [Public crawler request observations](crawler-probes.json)
- [Release, activation, missing evidence, and rollback](completion-release.md)
- [Production crawl and URL table](production-baseline/audit.md)
- [Machine-readable production inventory](production-baseline/inventory.json)
- [Technical audit and validation](technical.md)
- [Keyword and URL database](opportunities.json)
- [Growth, competitors, GEO and outreach](growth.md)
- [Monitoring, discovery and activation](operations.md)

## Implementation checklist

| Phase | Status | Evidence or dependency |
|---|---|---|
| 1. Repository, URL and visual baseline | Implemented and verified | 147 production URLs checked. Preview captures across eight widths and three languages. |
| 2. Keyword research and mapping | Implemented and verified for qualitative research | Ten prioritized clusters. Demand, CPC and competitor keyword exports require authorized datasets. |
| 3. Canonicalization, filters and language | Implemented and verified | Build, route tests and preview checks. Live deployment pending. |
| 4. Metadata, schema and sitemap | Implemented and verified | 210 canonical pages in the build, including the three localized seller guides. Illustrated listing covers are excluded from property image schema and sitemaps. |
| 5. Search Console, IndexNow and discovery | Implemented, pending credentials and production activation | Read-only production rehearsal and mocked API calls. Provider submission and indexing verification remain pending. |
| 6. Geographic and category architecture | Implemented and verified | Four curated category paths and eligible Montréal, Brossard and Longueuil pages. The larger city × category matrix is intentionally excluded. |
| 7. Seller resources and tools | Implemented in preview | Three checklist editions link to the existing form and are discoverable from the localized FAQ. Additional calculators require verified inputs and a distinct user need. |
| 8. Editorial publishing | Implemented and verified for the release gate | The resource inventory and article assets were present. The historical generator source and a daily editorial scheduler were unavailable. |
| 9. GEO and entity clarity | Implemented and verified for technical implementation | Stable entities, crawl policy and benchmark protocol. AI citation results are unavailable. |
| 10. Performance and conversion measurement | Implemented and verified in preview and lab | GA4 data and field performance require authorized data. |
| 11. Digital PR | Implemented for research and drafts | Backlink analysis awaits provider exports. Outreach requires authorization. |
| 12. Monitoring, tests and operations | Implemented, pending production activation | CI, guarded scheduled workflow, local runbook and release checklist. |

## Release order

1. Review the preview changes alongside the unpublished UI and Resources work. The SEO build depends on that local preview. Prepare a reviewed pull request from the agreed baseline. This branch contains changes from prior preview requests.
2. Verify the exact reviewed deployment at the primary host. Check redirects, robots, sitemap index, alternates and a current and withdrawn listing.
3. Activate production monitoring according to the [runbook](operations.md). Store its data privately.
4. Compare verified Search Console coverage with the baseline and report technical eligibility separately from indexing.
