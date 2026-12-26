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

- **Terminal Business Card (`functions/_middleware.js`, `card.json`)**: Running `curl dieight.com` returns an ANSI 256-color relativistic black hole card; browsers render the full-screen homepage as usual.

## Local Development

```bash
python -m http.server 8000
# or
npx serve .
```

## Deployment

Hosted on Cloudflare Pages (`dieight` project → `https://dieight.com` with `www.dieight.com` 301 redirect and `functions/_middleware.js` edge middleware). Deploy directly via `npx wrangler pages deploy . --project-name dieight --branch main` or by connecting this repository in Cloudflare Pages.
