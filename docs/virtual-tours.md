# Optional virtual tours / Visites virtuelles facultatives

Imported properties may include `property.virtualTourUrl`. This is optional: the
28 published listings checked on 2026-10-28 had no tour URL. No tour or room model
has been invented or attached to them.

Supported source URLs:

- `https://my.matterport.com/show/?m=<11-character model ID>`
- `https://kuula.co/share/<post ID>`
- `https://kuula.co/share/collection/<tour ID>`
- YouTube watch, Shorts, `youtu.be`, and embed links with one valid video ID.
  They normalize to a watch link and use the privacy-enhanced YouTube embed.

Verify the link on the property's Centris/broker source and verify that the tour
shows that property before adding it through the reviewed import/update process.
Keep the public record and corresponding submission synchronized. A Centris
listing URL or ordinary photo is not a virtual tour. YouTube entries are labelled
as **property videos**, never as 360° tours. Keep source evidence
with the data update; this UI change does not update production records.

The UI normalizes provider URLs and removes tracking/autoplay parameters. It
does not create an iframe until the visitor selects **Start the tour**. A direct
provider link remains available if the tour cannot be embedded. Closing the
tour removes the iframe. Invalid or missing URLs produce no tour entry and do
not break the listing. A provider's valid URL format does not prove that its
underlying tour is still published; check availability during source updates.

YouTube is loaded only after the visitor opens the video, without autoplay. The
iframe sends only an origin referrer (`strict-origin-when-cross-origin`), which
allows YouTube to identify the embedding site. A direct watch link remains
available, including in the static page before JavaScript loads. Existing
Matterport and Kuula behaviour is unchanged. Adding a video link does not upload
or replace any listing photo or private video file.

Verified YouTube videos also have a labelled play control beside the photo count.
It opens the existing player, scrolls it into view and focuses its close control.
Missing or invalid URLs, sample properties and confidential listings do not show
this control. The photo viewer and photo order are unchanged.
The public catalogue validates reviewed provider URLs on both imported and
submitted listing records, without copying arbitrary source fields or changing
the public submission validator.

Les annonces importées peuvent inclure `property.virtualTourUrl`. Vérifiez la
visite sur la source Centris ou le site du courtier et son association à la
propriété avant de l’ajouter. Sans lien valide, aucune entrée de visite n’est
affichée. Le service externe ne se charge qu’après un clic du visiteur.
