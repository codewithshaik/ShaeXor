# SHÆXOR

A standalone creative agency website with nine HTML pages. The work archive leads to four independent concept studies. Services includes indicative investment and Studio explains the approach.

Serve the folder with `python3 -m http.server 8080`, then open `http://localhost:8080`. No dependency installation is needed.

Edit page copy, navigation, pricing, concepts or the email address in `scripts/build.py`. Run `python3 scripts/build.py` to regenerate the HTML and `node scripts/check.mjs` to verify links and assets. The generated pages are checked in and can be served from the repository root on a static host, including GitHub Pages.

The work imagery is generated concept art. The project brief opens a prefilled email draft to the address supplied in the references.

The home page opens with a 3D scroll story. Its source is `src/scene.js`, bundled into the checked-in `assets/scene.js`. To change it, run `npm install --prefix src` once, then `npm run build:scene --prefix src`. Those tools live in `src` so the hosting build has nothing to install. Without WebGL the same panels show as ordinary sections, and reduced-motion visitors get still frames. `assets/shaik-subhani.webp` is the cut-out portrait. NULL, the speaker in the story, is a concept product.

The logo is `assets/logo.svg`. `assets/logo.js` draws the same mark in live 3D over it, small in the header and large on the Studio page, and falls back to the SVG.

Cloudflare Workers uses `wrangler.jsonc`. The deploy command is `npx --yes wrangler deploy`. Its custom build copies the generated HTML and public assets into `dist/`.
