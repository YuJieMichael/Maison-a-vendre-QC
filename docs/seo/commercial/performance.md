# Commercial performance evidence

Lighthouse 13.8 ran against the built site on localhost using its default simulated mobile profile. Results for the three new pages sampled twice are ranges. The hotel calculator and existing-route comparisons each have one sample per build.

| Route | Mobile LCP | Total Blocking Time | Layout shift |
|---|---:|---:|---:|
| French restaurant listings | 1.58 to 1.65 s | 0 ms | 0 |
| English restaurant acquisition checklist | 1.05 s | 0 ms | 0.012 |
| French restaurant operating-margin calculator | 1.05 s | 0 ms | 0 |
| English hotel occupancy, ADR and RevPAR calculator | 1.05 s | 0 ms | 0 |
| French homepage, pre-expansion to candidate | 8.10 s to 8.07 s | 28 ms to 28 ms | 0.001 |
| French seller form, pre-expansion to candidate | 10.44 s to 10.43 s | 25 ms to 30 ms | 0.001 |

The new restaurant listing and guide serve content without the React bundle or a third-party storefront request. Calculator pages load a local module. For the new restaurant collection, the largest element was the listing cover. Its trace shows why prioritizing a document that can display immediately matters on mobile. In the existing homepage trace a large portion of the wait was element rendering even though the first listing image loaded quickly. The existing seller form depends on the shared app and form-module transition from the homepage fragment. These are unresolved issues. The expansion kept the existing UI and interaction paths. Field p75 and INP still require production field data or CrUX coverage. [Web Vitals thresholds](https://web.dev/articles/vitals)

The scale check rendered **240 localized fixture pages** for 80 concepts against a synthetic **5,000-row catalogue**. It measured build-side validation and file output, with shared visual component functions stubbed. It does not measure production database capacity, cache-hit ratios or Cloudflare edge latency. The real build reads the catalogue snapshot once, evaluates each inventory selection once, and emits a sitemap child for the new routes. The [scale JSON](scalability.json) contains timings from the saved run.

To reproduce, build the candidate and run the existing Lighthouse command from the [performance runbook](../completion-performance.md) with the routes below. Keep full traces private if they include traffic data. Record the machine, profile and Chrome version when comparing runs.

| Lab route | Resolved path |
|---|---|
| Restaurants | `/fr/commercial/restaurants-a-vendre/` |
| Acquisition guide | `/en/commercial/restaurant-acquisition-checklist/` |
| Restaurant calculator | `/fr/commercial/calculateur-marge-exploitation-restaurant/` |
| Hotel calculator | `/en/commercial/hotel-occupancy-adr-revpar-calculator/` |
| Homepage | `/fr/` |
| Seller form | `/fr/#publier` |
