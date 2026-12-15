# Jeremy Robards Portfolio

A Next.js App Router site for case studies, the project archive, film work, and a résumé. It exports a static site for Cloudflare Pages.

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

The home route starts the animated koi pond when it enters the viewport. Moving the pointer refracts the water, and clicking, tapping, or using the focused pond with Enter or Space makes a splash. The simulation extends past the visible crop, so koi can leave and return. Canvas 2D renders the bed, animated sunlight, sprites, and ripples on supported browsers, including those without WebGPU. React Three Fiber adds optional GPU highlights. The pond pauses when it scrolls offscreen or the tab is hidden. The theme setting is stored in the browser.

Project records live in src/content/projects.ts. The résumé and PDF generator share src/content/resume.json. The downloadable PDF is generated from the same résumé content. Use npm run resume:pdf to generate a tagged candidate under .next for review. Use npm run media:build to regenerate image widths and the social card.

## Cloudflare

Production runs on the `jeremyrobards-site` Pages project. From the `main` branch, run `npm run build` and `npm run deploy` to publish `out` to the existing custom domains. To publish a Pages preview, run the deploy command from a feature branch.

`npm run preview` serves the export locally with Wrangler, and `npm run deploy:check` validates the export without uploading it. Legacy collection aliases are in `public/_redirects`.
