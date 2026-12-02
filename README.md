# dieight.github.io

Personal homepage, interactive scroll-driven project showcase, WebGL2 black hole renderer, and technical blog — built with zero external build dependencies.

## Highlights

- **Scroll-Driven Sticky Stage (`index.html`, `script.js`, `style.css`)**: Follows page scroll smoothly with chapter-specific dynamic theming and live interactive stages:
  1. **Blockcolc · 方块钟** — 3D isometric voxel island & rising tower synced to scroll progress
  2. **Black-Hole-Star (MoM-BH*-1)** — live embedded WebGL2 relativistic ray tracer with orbit dragging
  3. **Ghostty Blackhole for Windows** — gravitational-lensed HLSL terminal code simulation
  4. **dsh-token-poker** — scroll-scrubbed Texas Hold'em hand progression & LLM reasoning flow
- **Full-Screen WebGL2 Black Hole Renderer (`/blackhole/`)**: Schwarzschild zero-geodesic integration, Shakura–Sunyaev accretion disk, Compton-thick gas-reddened envelope, and HDR Gaussian Bloom.
- **Technical Blog (`/blog/`)**: Pure static HTML articles with reading progress bar, code copy buttons, and RSS feed (`/rss.xml`).

## Local Development

```bash
# Serve locally with any static server
python -m http.server 8000
# or
npx serve .
```

## Deployment

Push to `main` branch — GitHub Pages auto-deploys directly from repository root (`.nojekyll` enabled).
