# Performance evidence

Lighthouse 13.8 measured two cold mobile navigations per route on both local production builds, with two additional measurements of the final Resources hub. The baseline is the saved build at the start of this follow-up. Measurements below are ranges for the two samples. TTFB and LCP phase details come from the browser trace. The LCP column uses Lighthouse's simulated mobile timings. [Machine-readable measurements](performance-verification.json)

| French route | Baseline LCP | Latest measured LCP | Latest observed trace LCP | Largest element |
|---|---:|---:|---:|---|
| Homepage | 8.11–8.28 s | 8.05–8.17 s | 625–724 ms | Lead rental listing photo |
| Hotels and motels | 7.18–8.47 s | 8.31–8.36 s | 526–572 ms | Introductory paragraph |
| Property detail | 7.45–7.63 s | 7.39–7.58 s | 590–628 ms | Gallery cover |
| Resources hub | 4.31–6.04 s | 5.98–5.99 s | 597–622 ms | Lead guide cover |
| Window replacement guide | 2.56–2.57 s | 2.57 s | 354–364 ms | Article cover |
| Seller form fragment | 10.46–10.47 s | 11.26–11.37 s | 788–805 ms | Seller form introduction |

The account page now loads its UI on demand. Lighthouse measured approximately 7.2–7.6 kB less local script transfer across the six routes. The first Resources cover is discoverable in the HTML head and uses the same URL when the guide list loads. Its trace showed 15–44 ms of resource load delay, down from 171–214 ms in the intermediate runs. The render phase remained the bottleneck, and the simulated LCP results did not show a reliable improvement. The seller-form simulation slowed across both samples. Its largely render-bound LCP follows initial homepage shell and JavaScript work. The two runs per build establish the observed ranges, with limited data for causal attribution.

The homepage trace measured 594–677 ms of element render delay and 4–15 ms of local TTFB. The detail page showed 560–600 ms of element render delay with 4–6 ms of TTFB. The category text target had 520–567 ms of element render delay. Image downloads were short in the local trace. The shared entry chunk remains 447 kB minified and roughly 154.5 kB gzip. Further reducing the amount of code needed for the initial view and preserving the server-rendered shell while enabling interactions merit a dedicated implementation and a new visual baseline. The build warning for the separately loaded 3D viewer does not imply that every page loads it.

The build remains above the 2.5-second mobile LCP target on all sampled routes. Field INP, traffic-weighted p75, real CDN timings and production regressions remain unverified. A deployed CrUX report or consented field data by route group is needed for those conclusions. [Web Vitals thresholds](https://web.dev/articles/vitals)

## Reproduce the mobile runs

Use the saved baseline and candidate builds on ports 4175 and 4173. Run Lighthouse 13.8 with the same installed Chrome and default simulated mobile profile. Use two cold runs per route. Repeat the Resources measurement after any resource-priority change. Name artifacts with the report script’s `lh-before-<route>-<n>.json`, `lh-after-<route>-<n>.json`, and `lh-final-resources-<n>.json` convention.

```sh
node ../seo-completion-evidence/node_modules/lighthouse/cli/index.js http://127.0.0.1:4173/fr/ --only-categories=performance --output=json --output-path=../seo-completion-evidence/lh-after-home-1.json --chrome-flags="--headless --no-first-run --disable-extensions" --quiet
node scripts/seo-performance-report.mjs ../seo-completion-evidence
```
