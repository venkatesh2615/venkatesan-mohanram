# Venkatesan Mohanram

[Visit my portfolio](https://venkatesan-mohanram.pages.dev/) · [Public résumé](https://venkatesan-mohanram.pages.dev/Venkatesan-Mohanram.pdf) · [LinkedIn](https://www.linkedin.com/in/venkatesan-mohanram/)

My personal site covers engineering leadership, multi-agent systems, conversational AI, enterprise retrieval and cloud architecture on AWS and Azure. The last section links to two personal projects.

## Implementation

A semantic HTML page with local fonts, a Three.js planetary shader, a particle halo, an interactive expertise diagram and a scroll-linked career timeline. The animation respects reduced motion and can be paused manually. No API keys, microphone permissions or paid inference are needed.

## Development

Use Node 22.24 or a compatible recent version. Run `npm ci` and `npm run dev -- --host 127.0.0.1 --port 5184`. In a second terminal, run `npx playwright install chromium`, then `npm run check` or `npm run shots`. CHROME_PATH can point to an existing Chromium installation. BASE overrides the URL under test.

Run `node scripts/resume.mjs` to regenerate the public résumé. Use `npm run build` and deploy dist to the venkatesan-mohanram Cloudflare Pages project. The included portrait is personal. Font licenses are in public/licenses.
