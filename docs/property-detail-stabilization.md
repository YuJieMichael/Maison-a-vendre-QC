# Property detail and navigation

Property detail requests still use the public listing reference and the existing buyer enquiry endpoint. A viewing link uses `#acheter?listing=<reference>&intent=viewing&placement=<placement>`. The four tracked placements are `top`, `sidebar`, `mobile` and `final`. The secondary question action uses `intent=question`. The existing document and confidential request flows are separate. Preferred viewing time is recorded in the existing enquiry notes. A saved request does not confirm an appointment.

## Published property content

The generated HTML and interactive property page share the verified feature grouping, targeted description formatting, viewing labels and responsive cover sources. Editorial formatting applies to the display copy. Unknown facts are hidden where no value is available, and any ambiguous room dimensions remain in the original published format. Never publish a confidential photo or replace a missing property photo with an unrelated home. Optional media errors leave the public catalogue usable.

## Scroll behavior

Page changes, browser Back and Forward, and language switches begin at the top. Genuine section links scroll to their named target. Catalogue filters use the dedicated location-change event to preserve scroll and focus during a search. The photo viewer uses same-address history entries to support Back dismissal while retaining the page scroll and restoring focus.

## Measurement

Existing consent controls apply to viewing CTA clicks, viewing form opens, attempted submissions and confirmed requests. Property questions have their own events. The analytics payload contains the event, language and allowlisted placement. It excludes contact details, enquiry URL parameters and free-text input. Success fires only after the existing endpoint returns its confirmed response.
