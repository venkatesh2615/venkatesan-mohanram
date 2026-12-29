# Continuity 2500

Three interactive studies for Venkatesan Mohanram’s AI engineering portfolio. [Compare desktop and mobile previews](https://vm-continuity-2500.pages.dev/).

## [01 · Echo](https://vm-continuity-2500.pages.dev/echo)

Interrupt a synthetic signal, watch its strands separate, then resume from the saved animation time. No audio capture or inference.

![Echo on desktop and mobile](public/previews/echo.jpg)

## [02 · Alloy](https://vm-continuity-2500.pages.dev/alloy)

Pass the context between three roles. A reflective knot changes orientation as each role takes over.

![Alloy on desktop and mobile](public/previews/alloy.jpg)

## [03 · Orbit](https://vm-continuity-2500.pages.dev/orbit)

Pick a satellite or use the arrows to move between PanelCoach and ArbiterMesh. A shader renders the planet, surface lighting and atmosphere.

![Orbit on desktop and mobile](public/previews/orbit.jpg)

## Local development

Use Node 22.24 or a compatible recent version. Run `npm ci` and `npm run dev -- --host 127.0.0.1`. With the server running on port 5173, run `npx playwright install chromium`, then `npm run check` or `npm run shots`. Set CHROME_PATH to use an existing Chromium executable. BASE overrides the site tested.

Build with `npm run build`. The static dist folder goes to Cloudflare Pages using Wrangler Direct Upload. The comparison page uses lightweight previews. Each study loads Three.js independently of the gallery. Use the motion toggle or system reduced-motion setting. The interactions illustrate engineering ideas with local graphics. They do not run AI services.

## Design research

- Echo explores [audio visualisation with Three.js](https://tympanus.net/codrops/2025/06/18/coding-a-3d-audio-visualizer-with-three-js-gsap-web-audio-api/) using procedural waves instead of audio.
- Alloy draws on [design and motion in portfolio work](https://tympanus.net/codrops/2025/12/02/two-portfolios-one-process-where-design-motion-and-code-come-together/).
- Orbit considers [GPU rendering of a planet](https://tympanus.net/codrops/2026/04/21/false-earth-from-webgl-limits-to-a-webgpu-driven-world/) with a WebGL implementation.

The scenes are original. Fontsource packages provide locally hosted type. Font licenses are in public/licenses.
