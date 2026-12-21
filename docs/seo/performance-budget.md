# Production performance verification

Run three comparable mobile Lighthouse audits against each representative destination, using the same Lighthouse and Chrome versions, throttling, screen emulation and network conditions. Use cold browser profiles and avoid competing builds or crawls during measurement.

| Report key | Live URL |
|---|---|
| home | https://maisonavendreqc.ca/fr/ |
| catalogue | https://maisonavendreqc.ca/fr/proprietes/ |
| detail | https://maisonavendreqc.ca/fr/proprietes/100046/ |
| article | https://maisonavendreqc.ca/ressources/preparer-maison-vente/fr/ |
| commercial | https://maisonavendreqc.ca/fr/proprietes/garderies/ |
| calculator | https://maisonavendreqc.ca/fr/taxe-de-bienvenue/ |
| form | https://maisonavendreqc.ca/fr/#publier |

Enable Do Not Track in each browser test profile and verify that `navigator.doNotTrack` is `1` before loading the site to avoid creating visitor events. Test canonical public URLs directly. Some filtered/QA and private form routes are intentionally excluded from indexing. Save complete Lighthouse JSON using the filenames `home-1.json` through `home-3.json`, etc. Do not submit real enquiries while profiling.

Run this report from the repository root:

```sh
node scripts/summarize-lighthouse.mjs path/to/lighthouse-results
```

The report rejects inconsistent mobile configurations, invalid results, missing metrics and mixed URLs. It reports median performance, accessibility, best practices, SEO, Largest Contentful Paint, Total Blocking Time, Cumulative Layout Shift and transferred bytes.

| Objective | Target |
|---|---:|
| Lighthouse performance | 100 |
| Accessibility | 100 |
| Best practices | 100 |
| Public eligible page SEO | 100 |
| LCP | < 1.8 s |
| TBT | < 100 ms |
| CLS | < 0.05 |
| Field INP | < 150 ms |

A target miss remains visible in the report. INP needs authorized real-user field measurements; lab TBT does not establish field INP. Review realistic route-level profiler results before choosing optimizations. Keep baseline and post-release evidence, and avoid changing page content or suppressing functionality to influence the score.
