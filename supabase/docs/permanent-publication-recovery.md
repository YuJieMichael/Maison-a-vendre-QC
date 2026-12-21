# Permanent publication recovery

The production forward migration `20261221040056_restore_automatic_expirations_and_protect_existing_inventory.sql` records the existing inventory and the automatically expired submissions in the restricted `private.permanent_publication_recovery` table. It retains the original submission and the original public projection (if present) without exporting customer data. Access is denied to anonymous, authenticated and service-role clients. Do not expose or commit the table contents.

The approved restoration preserves original IDs, creation dates and media relationships. Re-publication goes through the public projection triggers for listing number, video, keywords and confidentiality. The migration records accurate restoration audit events. The permanent flag and constraint prevent future expiry timers throughout normal changes. The Centris sync skips automatic withdrawals for protected submissions.

## Verification

- Confirm the count of protected, published submissions matches the public projection.
- Confirm no protected submission has a timer or is eligible for notices.
- Confirm both restored listing numbers have the same internal IDs in submission and publication.
- Check original records against the restricted recovery snapshot and compare status counts.
- Run the full disposable database test suite and verify the public site in all languages after a normal release.

## Rollback procedure

Prefer a forward correction to a production error, preserving the business owner's requested protection. Before a complete rollback, require explicit authorization because reversal would remove restored listings and re-enable automatic expiry and feed withdrawals.

Take a fresh restricted backup and review subsequent audit events and submission revisions. Never overwrite records changed after the migration. In a single transaction under maintenance, restore the original lifecycle and sync function from the preceding migration, remove the permanent constraint and trigger, then restore only the affected unchanged records' lifecycle values from the restricted snapshot. Remove a restored public projection only after comparing its current revision, property, media and listing number against the saved original submission. Existing published rows need no projection replacement. If any state differs, stop the full rollback and reconcile the individual listing manually. Record each reversal in the audit system, preserving previous audit records. Retain the restricted recovery snapshot. Validate inventory consistency, privileges and the notice schedule before committing. Use a new forward migration for rollback and never rewrite the applied migration history.

Website deployments do not reverse database changes. For a website-only rollback, restore the prior verified Cloudflare deployment using the existing release procedure, and keep database protections.
