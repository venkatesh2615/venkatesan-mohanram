# Venkatesan Mohanram

[Visit my portfolio](https://venkatesan-mohanram.pages.dev/) · [Public résumé](https://venkatesan-mohanram.pages.dev/Venkatesan-Mohanram.pdf) · [LinkedIn](https://www.linkedin.com/in/venkatesan-mohanram/)

My personal site covers engineering leadership, multi-agent systems, conversational AI, enterprise retrieval and cloud architecture on AWS and Azure. The last section links to two personal projects.

## Implementation

The opening uses a Three.js planetary shader and a particle halo. The following sections share a canvas animation clock. It draws a projected sphere of six specialties, a three-stage career timeline, faceted crystals, radio signals and project illustrations. Two original generated backgrounds are stored locally as WebP files. The timeline plays on demand. The motion controls and system reduced-motion preference apply across the site.

The experience runs entirely in the browser. No API keys, microphone permissions or paid inference are needed.

## Development

Use Node 22.24 or a compatible recent version. Run `npm ci` and `npm run dev -- --host 127.0.0.1 --port 5184`. In a second terminal, run `npx playwright install chromium`, then `npm run check` and `node scripts/motion.mjs`. Capture previews with `npm run shots` and `node scripts/chapters.mjs`. CHROME_PATH can point to an existing Chromium installation. BASE overrides the URL under test.

Run `node scripts/resume.mjs` to regenerate the public résumé. Use `npm run build` and deploy dist to the venkatesan-mohanram Cloudflare Pages project. The included portrait is personal. Font licenses are in public/licenses.
