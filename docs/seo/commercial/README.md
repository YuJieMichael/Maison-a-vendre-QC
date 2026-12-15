# Commercial expansion handover

The release candidate is in the private preview. The public site remains on the pre-expansion version. The visible entry point added to the existing site is the approved guide link inside the business-purchase FAQ answer. From there people can reach the commercial hub, category pages, buyer guides, tools and seller workflow through ordinary HTML links.

## Inventory and release coverage

| Metric | Count on this build |
|---|---:|
| Existing commercial collections counted | 3 concepts / 9 localized URLs |
| New commercial pages | 23 concepts / 69 localized URLs |
| Total commercial landing coverage | 26 concepts / 78 localized URLs |
| Eligible commercial URLs on the production configuration of the preview build | 78 |
| Commercial URLs excluded by the build gate in this snapshot | 0 |
| All site-wide eligible URLs in the preview build | 279 |
| Newly deployed commercial URLs | 0 |
| Google indexing | Unknown |

The nine existing URLs are the hotel and motel, daycare and business category sets. Individual listings, catalogue filters, Resources articles and alternate query strings are outside the landing-page count. The [inventory and page quality register](inventory.json) records the individual canonical, localized alternatives check, rendered schema types, discovery status, reviewed source links, public inventory count, eligibility and publication status.

The public catalogue snapshot contained 33 properties across all sectors. The new restaurant collection had one qualifying fast-food business in Brossard with an explicit business type. The hotels and motels have sufficient provincial stock for separate evidenced subtypes and the Laurentians crossed the threshold for a combined lodging page. The platform has three daycares, with only one explicitly advertised as subsidized. The other entries do not establish viable individual daycare subcategory or city markets. Local restaurant pages in Montréal, Laval and Longueuil need actual qualifying stock and standalone local material. Brossard's one restaurant belongs in the Québec collection until the local page can support a useful comparison. Commercial office, industrial, income-only and rental queries remain mapped to relevant existing functionality or a research row where inventory or supported data is insufficient.

At least 41 more three-language concepts would be required to reach 200 URLs from 78. A city page needs three eligible listings and locality-specific material. Narrow acquisition segments need a stable explicit public classification. Some information topics require current source review by a qualified subject specialist. The [geographic matrix](geographic-opportunities.json) distinguishes observed zeroes from unavailable region or subtype information.

## Keyword and competitive research

The [commercial keyword database](keywords.json) combines new multilingual candidates and relevant prior qualitative research. It records the cluster, intent, market, proposed destination, current coverage, inventory needs, priority, source links and missing metrics. A list view or filtered catalogue destination is identified separately from an indexable canonical. Phrase variants such as fonds de commerce and restaurant business for sale route to the same concept where appropriate. The [source matrix](keyword-topics.tsv) is the editable input.

The current files contain 344 keyword candidates and 189 geographic assessments. The 39 deferred research clusters are excluded from the URL count.

- **Hospitality.** Public marketplaces offer type-level motel inventory and region-level business lists. Use separate Québec hotel and motel pages, with a shared full category and one verified region page. The editorial opportunity is comparing actual room-night availability, off-season work, and whether real estate is included. [Québec motel listings](https://entreprisesavendre.quebec/entreprises/categories/motel) · [Laurentides regional listings](https://entreprisesavendre.quebec/entreprises/regions/laurentides)
- **Restaurants.** Competitors show a strong distinction between all Québec restaurant types and Montréal transactions. Existing French and Chinese market terminology includes fonds de commerce, restauration rapide, 餐厅转让 and 生意转让. The candidate separates inventory, equipment, occupancy, revenue validation and sale preparation. [Québec restaurant category](https://entreprisesavendre.quebec/entreprises/categories/restaurant) · [Montréal restaurants](https://entreprisesavendre.quebec/entreprises/montreal/restaurants) · [Québec Chinese business listings](https://www.iu91.com/content/Index/cid/12?province=QC)
- **Daycares.** Competitors present advertised capacity, subsidy status and whether the building is included as distinct decision factors. We keep the existing category and add separate buyer, subsidy comparison, premises and seller destinations. The guides ask buyers to verify the actual operator and public status rather than implying transferability. [Montréal daycare market](https://sellingmtl.com/fr/garderies/) · [Québec childcare types](https://www.quebec.ca/famille-et-soutien-aux-personnes/enfance/garderies-et-services-de-garde/types-services-garde)
- **Other commercial markets.** The site uses the current business and property taxonomy. Commercial land uses the explicit advertised zoning component as a filter and sends project questions to the municipality. Income-property guidance addresses actual occupancy, rent and expense records without claiming that all plex listings operate as investments. [Centris business inventory](https://www.centris.ca/fr/commerce~a-vendre) · [PMML](https://pmml.ca/) · [BDC acquisition due diligence](https://www.bdc.ca/en/articles-tools/start-buy-business/buy-business/buying-business-conducting-due-diligence)

These searches establish observed competing page types and commercial vocabulary. They do not establish volume, difficulty, CPC, current ranks or validated demand for each exact phrase. Canadian keyword, site query and competitor exports remain required for that evidence. Existing status fields in the [release guide](release.md) cover access and activation.

## Information architecture and publication

The localized FAQ answer links to `/{lang}/commercial/`. The hub links to prioritized collections and editorial guides. Collections link to corresponding public listing details and relevant buyer, seller or comparison guides. Guides link back to existing categories, current listings when appropriate, and related niche guides. No additional links enter the global nav or footer. Seller CTAs open the existing submission form and use its established 30-day offer language. Buyer CTAs use the current enquiry form with a validated property-type preset. A restaurant uses the actual Business choice, with restaurant details supplied by the buyer. The preview verifies navigation and prefill. It does not issue real submissions. Existing consented success measurement remains in place. Authorized staff can aggregate successful buyer enquiries by the recorded property type in the existing private export. Restaurant-specific web attribution still requires an approved measurement setup and production verification.

Commercial definitions share the existing site meta and social metadata, French x-default, breadcrumbs, location paths, shared listing preview cards, resource types and global footer. The generator emits ordinary HTML links and only the tool routes load a calculator module. Collection schema describes the displayed links. Listing offer data stays on actual property details.

Restaurant classification uses the existing published Business type plus an exact reviewed business category such as Restaurant or Restauration rapide. Titles, descriptions and nearby uses are insufficient. Zoning uses the advertised structured feature and the guide explicitly calls for municipal confirmation. The template avoids reusing confidential stock on commercial collection pages and reads the public catalogue once per build. The original listing pages and assets continue to use their existing public presentation and redaction policies.

Add a concept as an authored page definition with an explicit unique intent, localized editions, relevant authoritative links, valid date and a discovery path. Check commercial content against existing articles and market filters before approval. Objectively invalid metadata, duplicate intent, missing editions and disconnected eligible pages fail the build. Editorial and subject review still govern truth, translation quality and substantive originality. See the [editorial queue](editorial-backlog.tsv) and [operations](release.md).

## GEO and backlink preparation

Commerce pages explain real acquisition tasks using definitions and verifiable sources and retain the site’s existing publisher identity. The [GEO question set](geo-queries.tsv) covers all three languages and annotates what to evaluate. For each product, record the exact question, market, language, mode and date, then capture any brand mention, cited URL, competitor source and factual error. AI product citations remain unverified. Public HTTP probes can detect response and CDN challenge variations for supplied user-agent headers. They cannot confirm access from genuine provider bot networks. The release plan covers logged crawler verification. [Existing live probe evidence](../crawler-probes.json) · [OpenAI crawler controls](https://developers.openai.com/api/docs/bots) · [Perplexity crawler controls](https://docs.perplexity.ai/guides/bots) · [Cloudflare AI Crawl Control](https://developers.cloudflare.com/ai-crawl-control/)

Print styles on the guides support saving a PDF from the browser. The hotel calculator reports occupancy, ADR and RevPAR. The restaurant calculator evaluates operating profit and margin. The formulas work in the browser, transmit no inputs and give no investment or valuation prediction. Each resource has a contextual backlink purpose in the [flagship target list](backlink-targets.json). It contains 27 candidate production destinations to verify after release. No outreach, submissions or backlink placements were performed. [STR lodging definitions](https://www.costar.com/en-gb/gbr/products/str-benchmark/resources/faqs) · [Statistics Canada operating margin methodology](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=2110017101)

## Verification and 41-section continuity

- [Independent HTTP verification](http-verification.json), [browser behaviour](browser-verification.json), and [existing UI visual regression](visual-verification.json).
- [Mobile laboratory and scalability measurements](performance.md) and [synthetic 240-page scale check](scalability.json).
- [Baseline production crawl](production-audit.md) and its [machine-readable inventory](production-inventory.json).
- [Original 41-section completion matrix](../completion-matrix.md). This expansion extends the commercial-related sections with the audited engine, subtype and local eligibility rules, new acquisition guides, tools, metadata and linking, queue withdrawal tests, multilingual evidence and extra backlink destinations. Search Console history, measured keyword competition, external crawler verification, field Web Vitals and provider activation remain separate.
- [Commercial release, operations and rollback](release.md).
