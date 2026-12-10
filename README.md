# Jeremy Robards Portfolio

A Next.js App Router site for case studies, the project archive, film work, and a résumé. It exports a static site for Cloudflare Workers Static Assets.

## Local

Use the Node version in .node-version and npm pinned in package.json. Run these commands from this folder.

```sh
npm ci
npm run dev
```

For production verification, run lint, type checking, the export, and the browser tests.

```sh
npm run lint
npm run typecheck
npm run build
npx --no-install playwright install
npm test
npm run deploy:check
```

The home route has a deferred koi pond. Moving the pointer refracts the water, and clicking, tapping, or using the focused pond with Enter or Space makes a splash. The simulation extends past the visible crop, so koi can leave and return. Canvas 2D renders the bed, animated sunlight, sprites, and ripples, with an optional React Three Fiber and WebGPU layer for highlights. The theme setting is stored in the browser. The device’s reduced-motion preference starts the pond with a still image, and the still is available if graphics initialization fails.

Project records live in src/content/projects.ts. The résumé and PDF generator share src/content/resume.json. The downloadable PDF is generated from the same résumé content. Use npm run resume:pdf to generate a tagged candidate under .next for review. Use npm run media:build to regenerate image widths and the social card.

## Cloudflare

Workers Builds uses the repository root, main branch, npm run build, and npm run deploy. Test the generated out directory locally or on an authorized Worker preview before changing hostnames. Legacy collection aliases are in public/_redirects. Custom domains remain configured separately from the source tree.
