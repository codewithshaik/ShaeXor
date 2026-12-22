# SHÆXOR

A standalone creative agency website with nine HTML pages. The work archive leads to four independent concept studies. Services includes indicative investment and Studio explains the approach.

Serve the folder with `python3 -m http.server 8080`, then open `http://localhost:8080`. No dependency installation is needed.

Edit page copy, navigation, pricing, concepts or the email address in `scripts/build.py`. Run `python3 scripts/build.py` to regenerate the HTML and `node scripts/check.mjs` to verify links and assets. The generated pages are checked in and can be served from the repository root on a static host, including GitHub Pages.

The work imagery is generated concept art. The project brief opens a prefilled email draft to the address supplied in the references.

The 3D scenes are rendered ahead of time with `src/render.py` and shipped as images (`assets/scene-*.webp`) and two short silent films (`assets/film-*.mp4`), so nothing is drawn live while the page scrolls. `assets/main.js` plays a film only while it is on screen, and reduced-motion visitors get the still poster. The tall lettering is a font, `assets/ShaexorTall.woff2`, made from Barlow Condensed by `src/stretch.py`. `assets/shaik-subhani.webp` is the cut-out portrait. NULL, the speaker, is a concept product.

Cloudflare Workers uses `wrangler.jsonc`. The deploy command is `npx --yes wrangler deploy`. Its custom build copies the generated HTML and public assets into `dist/`.
