# isol24.ch – one-page website

Plain HTML/CSS/JavaScript. No build step: upload the whole folder (except `assets/` originals, if you like) to the web host.

```
index.html        the homepage (all sections)
referenzen.html   all references (opened by "Mehr ansehen" under Referenzen)
galerie.html      all gallery photos (opened by "Mehr ansehen" under Galerie)
css/styles.css    design
js/i18n.js        all texts in German (de), French (fr) and English (en)
js/main.js        language switch, menu, before/after sliders, gallery, contact form
assets/img/       web-sized photos used by the page
assets/           original photos and brand guide (not loaded by the page)
```

## 1. Contact form (Web3Forms)

The form sends messages through the free service Web3Forms (250 messages a month on the free plan).
An access key is already set in `index.html` (`name="access_key"`). Messages go to the email
address that key was created for.

To send messages to a different address (e.g. **info@isol24.ch**): go to https://web3forms.com,
enter that address, copy the key from the email Web3Forms sends, and replace the value of
`access_key` in `index.html`.

## 2. Preview locally

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080.

## 3. Common edits

- **Change a text:** edit it in `js/i18n.js` in all three languages (same key in `de`, `fr`, `en`).
- **Gallery:** the homepage shows five photos (one wide photo and one beside it, then three below) and a "Mehr ansehen" button to `galerie.html`, which shows all photos in the same pattern, repeating every five. On tablets and phones the photos stack one per row. Header and footer are copied in `index.html`, `referenzen.html` and `galerie.html`, so change them in all three. Photo descriptions for screen readers (`gallery.g1`…`gallery.g15`) are in `js/i18n.js`.
- **Add a gallery photo:** put the original in `assets/`, make a web-sized copy (about 1400 px on the long side) in `assets/img/`, then copy one `<li>…</li>` line in `<ul class="gallery-grid">` in `galerie.html` (and in `index.html` if it should be among the five on the homepage) and change `src` and `alt`. Every 1st, 6th, 11th… photo is shown wide, so a landscape photo fits best there. The grid crops photos to fill their box; clicking opens the full, uncropped photo.
- **Replace a photo:** the page only loads the copies in `assets/img/`, not the originals in `assets/`. After replacing an original, make a new web copy, e.g. `sips -Z 1400 -s formatOptions 75 assets/gallery-3.jpeg --out assets/img/gallery-3.jpg` (iPhone photos ending in `.JPG` can come out sideways with `sips`; then rotate the copy with `sips -r 90`), then raise the `?v=` number in `index.html`, `referenzen.html` and `galerie.html` so browsers fetch the new file.
- **References (Referenzen):** `referenzen.html` shows all 6 buildings on white; the homepage shows 3 of them plus a "Mehr ansehen" button. The homepage shows 3 buildings as wide photo strips (`<li class="ref">` in `index.html`). Each has the photo, the building name and the place. `object-position` on the photo picks which part stays visible in the narrow strip (first number = left/right, second = up/down). Web copies of all 6 buildings are in `assets/img/reference-1.jpg` … `reference-6.jpg`.
- **Contact map:** the Switzerland outline with the pin under the address is drawn directly in `index.html` (`<a class="ch-map">`), so it stays sharp at any size. Clicking it opens directions to Neumatt 10 in Google Maps. The pin drops in once when the map scrolls into view.
- **Add a before/after project:** put the two photos (same framing) in `assets/img/`, copy one `<figure class="project">…</figure>` block in `index.html` and change both image paths. The divider follows the page scroll (down wipes from "Vorher" to "Nachher", up reverses it) and can always be dragged sideways; `WIPE_START` and `WIPE_END` in `js/main.js` set where on the screen the wipe begins and ends. It only moves with transforms and uses positions measured once, so it stays smooth on phones. With reduced motion turned on it stays in the middle. With reduced motion turned on it stays in the middle.
- **Scroll animation:** section content rises in as you scroll (`js/main.js`, "Scroll reveal"). New sections get it automatically. To animate one specific element, add `data-reveal` to it.
- **Link to a language directly:** `?lang=fr` or `?lang=en` at the end of the address.

