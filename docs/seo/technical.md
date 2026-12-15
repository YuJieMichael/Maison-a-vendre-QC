# Technical audit and validation

## Production baseline

On December 15, 2026 the crawl requested the sitemap, internal HTML links, legacy redirects, and representative filters, missing listings and Resources and FAQ routes over unauthenticated HTTP. Account and seller form routes use fragments and do not have separate HTTP addresses. The inventory has no authenticated data or verified Google-selected canonicals. [URL inventory](production-baseline/inventory.json)

| Observed production result | Count | Disposition |
|---|---:|---|
| Eligible sitemap pages with metadata, a main heading and internal discovery | 126 | Monitor after release. Thirty-three listings and three city pages have three editions each. |
| HTTP 200 alternate canonicals | 4 | The root correctly points to French. The sampled buy, rent and search facets advertise indexability in raw production HTML. The preview excludes functional facets. |
| Redirect probes | 10 | Legacy property redirects and trailing-slash normalization are present. The legacy tax-calculator route redirects to the catalogue. The FAQ link remains an intentional follow-up because restoring or replacing that tool changes a visible workflow. |
| HTTP 404 probes | 7 | One intentionally missing listing and six Resources/FAQ routes. The latter six have canonical HTML in the preview build. |

The brief lists 146 alternate canonicals, 30 not found, 14 noindex, one redirect and four crawled but unindexed URLs. Current Search Console data and the underlying historical URL exports were unavailable, so the individual historical entries remain unverified. Join exported URLs to the inventory. Retain intentional alternate canonicals, exclusions and removed URLs. Validate only issues whose cause has been fixed. [Google canonical troubleshooting](https://developers.google.com/search/docs/crawling-indexing/canonicalization-troubleshooting)

## Technical implementation

- Public variants use one production canonical each. The English and French tags are en-CA and fr-CA. Simplified Chinese remains zh-Hans. Groups are reciprocal and French is the x-default. Property pages preserve supplied facts and use reviewed translations where available. [Google localized versions](https://developers.google.com/search/docs/specialty/international/localized-versions)
- Functional catalogue queries stay available and receive noindex,follow in HTML and HTTP. These include type, transaction, query, sorting, price and other filters. Campaign-only parameters retain the clean canonical. Search engines can fetch the excluded variants to see the directive. Vite previews and alternate Worker hostnames send a noindex header. Hash views for the account, seller submission and other utilities are not independently discoverable. Authorization still protects private data. [Google faceted navigation](https://developers.google.com/crawling/docs/faceted-navigation)
- The sitemap index keeps the prior sitemap endpoints available and includes only approved canonical pages. Raw HTML and XML alternate groups agree. The sitemap uses permanent public property images where available and meaningful article dates. Core property lastmod is omitted while a reliable material-update timestamp is unavailable. [Google sitemap documentation](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- The central route and metadata engine lives in frontend/src/seo.ts and frontend/src/lib/seo-policy.mjs. Sitemap serialization lives in frontend/scripts/seo-xml.mjs. Resource and FAQ metadata share locale helpers. The organization and site have stable IDs. Listings use RealEstateListing and known prices, currency, transaction and public locality. Confidential addresses, private contact fields and signed images stay out of metadata. FAQ markup matches visible answers. General real estate FAQs do not qualify for Google's FAQ rich result. [Google structured data policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies) · [Google FAQ eligibility](https://developers.google.com/search/docs/appearance/structured-data/faqpage)
- City pages require an approved municipality and at least three genuine active listings. Montréal, Brossard and Longueuil pass. Other cities remain searchable. The four established category pages retain their distinct localized guidance. Geographic and category combinations require demonstrated intent, original local value, genuine inventory and a visible inbound link before publication. The existing links and layout were preserved.
- The seller guide has English, French and Chinese editions at /ressources/publier-une-annonce/{lang}/. Its checklist and offer details use the existing article design. The follow-up added a localized inbound link from the existing preparation question in the FAQ and verified all three pages in the resource sitemap. Account, form and draft routes remain intentionally excluded.

## Visual and functional evidence

Representative browser captures were taken before and after for home in all three languages, buy and rent results, the seller form, account, category, property, Resources, FAQ and an article. The eight viewport overrides covered 375, 768, 1024, 1440, 1920, 2560, 3440 and 3840 CSS pixels. The final sweep observed the expected headings, header and footer and zero horizontal overflows on the checked pages. The French seller guide CTA reached the existing form, where Vendre remained selected.

The original browser image buffers were lost when the browser automation session reset, so pixel-level parity with the original pre-SEO snapshot is unavailable. A separately stored baseline matched all 12 stylesheet byte hashes. In the initial build comparison, 133 existing HTML bodies matched byte for byte. The 75 article bodies differed after their resource and alternate-language links were changed to canonical destinations. The independent follow-up used a separately saved build and matched all 15 screenshots exactly. [Follow-up visual comparison](visual-verification.json)

## Performance

Lighthouse 13.8 measured the production bundle locally. The mobile homepage's LCP target was the first featured rental photograph. It now loads eagerly. Lead property and article image priority was raised without changing the underlying photos or crops. This was a controlled priority change. Future thumbnail and render improvements need comparable field and lab measurements. Total Blocking Time is a laboratory metric and field INP was unavailable. [Core Web Vitals](https://web.dev/articles/vitals)

| Laboratory route | Performance, before → after | LCP, before → after | CLS | TBT, before → after |
|---|---:|---:|---:|---:|
| French homepage, mobile | 73 → 74 | 8.80 → 8.14 s | 0.001 | 124 → 82 ms |
| Listing 100053, desktop | 97 → 97 | 1.30 → 1.29 s | 0 | 0 → 0 ms |
| Window replacement guide, mobile | 96 → 92 | 2.50 → 3.18 s | 0.028 | 31 → 19 ms |

The homepage split avoids downloading the full listing-detail and model modules to display the featured grid and carousel. The last two mobile-home runs transferred approximately 292 kB of local scripts before the split and 239 kB after it. The mobile homepage remains outside the 2.5 s LCP target in simulated lab conditions. The article run also exceeded that target on the last sample. Separate warm and cold samples and real device data are needed before drawing conclusions about the article regression. The final build reorganized the shared listing stylesheet into home and detail bundles while preserving the stylesheet source.

Run npm run build to regenerate and validate all 210 eligible routes. Run npm run test:domains for the crawler policy and mocked Search Console, IndexNow and Cloudflare behavior. Run npm run test:database to replay the schema in disposable PGlite. Field Web Vitals, Cloudflare deployment behavior, real Search Console coverage, actual IndexNow key validation and sitemap processing require hosted verification. [Follow-up performance measurements](completion-performance.md) · [Release validation](completion-release.md)
