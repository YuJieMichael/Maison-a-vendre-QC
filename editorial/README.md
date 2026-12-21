# Reviewed editorial publication

The public Resources catalogue is built from `frontend/public/ressources/index.json` and each article's three static language editions. The publication gate already checks review evidence, titles, original contributions, citations, commercial-intent overlap and duplicate passages. The queue extends those checks to future approved editions before they enter the public tree.

## Preparing an edition

Create a directory below `editorial/queue/<article-slug>/` in a reviewed feature branch. It must contain exactly:

- `post.json`, using the existing resource index schema with `status: "approved"` and a valid Québec-local calendar date in `date`.
- `fr/`, `en/` and `zh/`, each containing an `index.html` and its reviewed cover and optional illustration files.
- The image referenced in each edition's metadata must be a nonempty local WebP, AVIF, JPEG or PNG file. Every article image must have descriptive alternative text, intrinsic width and height, and local responsive assets when used. SVG illustrations must be local, non-interactive files.

The manifest must contain the localized `title`, `summary`, `imageAlt` and `audience` fields, and optional `image` (defaults to `thumbnail.webp`). Use the same article layout as the existing source files. The article's primary heading, document title, description, cover alt text and visible publication date must match the reviewed manifest.

Review metadata must contain:

- `intent` and `originalContribution` with a distinct search intent and substantive practical contribution.
- `reviewedOn` (the actual review date, no later than the approved publication date) and `translationsReviewed: true`.
- `sensitivity`, set to `standard` or `sensitive`. Sensitive financial, regulatory or other claims also require `subjectMatterReviewReference`.
- `imageRightsReference` documenting the actual image rights.
- `primarySources`, a nonempty list of verified authoritative HTTPS references cited in each language edition.
- `crossDomainReviewReference`, referring to the recorded comparison with the current Maison, Motel and Garderie editorial libraries. The reviewer verifies the distinct role, factual accuracy and citation relevance of the proposed edition across the three domains.
- `commercialIntent` for commercial categories, using a distinct intent that does not overlap with an existing commercial landing page or reviewed commercial guide.

Do not create a queue entry until all editions, imagery and claims have been approved. The workflow validates the evidence and content structure. A real reviewer remains responsible for the accuracy, originality, copyright, financial and regulatory claims, and translation quality.

## Publication

From the repository root after installing the locked frontend dependencies:

```sh
node frontend/scripts/publish-reviewed-resources.mjs
```

The default command checks the entire staged queue in a temporary copy of the public resources tree. It reports due, deferred and already published slugs. Local dates follow America/Toronto. The same reviewed edition can be retried safely. A changed edition with an already published slug fails rather than overwriting live content. Any incomplete or duplicate edition fails the whole candidate before the public tree is modified.

To prepare the public source tree for a release PR:

```sh
node frontend/scripts/publish-reviewed-resources.mjs --apply
node --test frontend/tests/resources-static.node.mjs frontend/tests/resource-publication-pipeline.node.mjs
npm run build
```

The application promotes only due editions after validating the full candidate and preserves all existing article files. The production build generates the localized resource index (removing private review metadata), Article schema, discovery hubs and resource sitemap from the approved inventory. Merging a reviewed PR through the normal production release workflow triggers the site's deployment. Verify the exact deployment commit, resource sitemap, article routes and home resource previews.

The GitHub workflow **Reviewed resource publication** validates a queue change merged to main and opens a release PR for any due editions. A daily check at 12:17 UTC also stages due editions without requiring a new commit. It also supports manual dispatch. Manual dispatch defaults to validation only; enable `create_pr` to prepare a release PR. The workflow runs the production build before opening its PR and never merges it automatically. Keep the release branch until its PR is reviewed and merge it through the normal release process, deleting its automation branch after merge.

## Scheduling and recovery

No historical generator source, approved generation credentials or confirmed daily publication schedule was available in the repository. The queue and review workflow are ready for already reviewed articles without a generation API. The daily schedule checks only the reviewed queue. An authorized scheduler may also dispatch this workflow with `create_pr` enabled. The GitHub repository must allow Actions to create pull requests. GitHub may require approval before the checks on a workflow-created PR run. Review and approve them through the normal release workflow. A scheduled release still requires the reviewed queue and normal PR/deployment approval. No synthetic article, fake source, or test content is published by this pipeline.

Validation failures make no public changes. A successful source promotion is reversible by reverting its release PR. If the process itself is interrupted during its file swap, review `frontend/public/.resource-publication-*/previous`, where the former public tree is retained. Recover that original tree before removing `frontend/public/.resource-publication.lock` and rerunning. The lock prevents concurrent promotion. The temporary candidate and original are cleaned automatically on a normal completion.
