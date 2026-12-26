# dieight.github.io

Personal homepage, full-screen scroll-driven interactive showcase, WebGL2 black hole renderer, and technical blog — built with zero external build dependencies.

## Highlights

- **Full-Screen Scroll Cinema (`index.html`, `script.js`, `style.css`)**: Edge-to-edge `100vw × 100svh` interactive stage with minimal floating typography, centered navigation, and continuous scroll morphing across 5 acts:
  - **00 · Profile** — Architectural grid & orbital rings morphing smoothly into ocean ripples
  - **01 · Blockcolc · 方块钟** — Kotlin + Jetpack Compose + Filament 3D native Android focus app showcase with scroll-driven isometric voxel construction
  - **02 · Black-Hole-Star (MoM-BH*-1)** — Full-screen live WebGL2 general-relativistic ray tracer with orbit drag
  - **03 · Ghostty Blackhole for Windows** — 1:1 WebGL2 port of `blackhole.live-b.hlsl` (48-step leapfrog geodesics, 5 styles `Gargantua / Frost / Amethyst / Eclipse / Aurora`, chromatic weak-field lensing, sharp photon ring, and `WORK_AREA` prompt shield)
  - **04 · dsh-token-poker** — Full-screen dark-emerald Hold'em arena with scroll-scrubbed hand progression & LLM reasoning
- **Full-Screen WebGL2 Black Hole Lab (`/blackhole/`)**: Schwarzschild zero-geodesic integration, Shakura–Sunyaev accretion disk, Compton-thick gas-reddened envelope, and HDR Gaussian Bloom.
- **Technical Blog (`/blog/`)**: Pure static HTML articles with reading progress bar, code copy buttons, and RSS feed (`/rss.xml`).

- **Terminal Business Card (`functions/_middleware.js`, `card.json`)**: Running `curl https://dieight.com` returns an ANSI 256-color relativistic black hole card; browsers render the full-screen homepage as usual.

## Local Development

```bash
python -m http.server 8000
# or
npx serve .
```

## Deployment

Hosted on Cloudflare Pages (`dieight` project → `https://dieight.com` with `www.dieight.com` 301 redirect and `functions/_middleware.js` edge middleware). Deploy the public HTML, CSS, JS, images, XML, card.json, robots.txt, blog and blackhole directories from a staging directory, keeping functions/ in the working directory. Exclude docs, ops and Git metadata from static uploads.

Run `node ops/test-card.mjs` before publishing. The optional `dieight-cli-card` Worker uses `ops/cli-http.mjs` on the exact route `http://dieight.com/` to serve the public terminal card for `curl dieight.com`. Deploy it together with middleware changes. Browsers still redirect to HTTPS. The Worker has no origin or data bindings.
