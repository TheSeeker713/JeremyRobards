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

The graphics surface is deferred on the home route. Theme and motion settings are stored in the browser. Reduced motion leaves the static visual loaded. The rest of the page remains available if graphics initialization fails.

Project records live in src/content/projects.ts. The résumé and PDF generator share src/content/resume.json. The current download is the original verified PDF. Use npm run resume:pdf to generate a tagged candidate under .next for review. Use npm run media:build to regenerate image widths and the social card.

## Cloudflare

Workers Builds uses the repository root, main branch, npm run build, and npm run deploy. Test the generated out directory locally or on an authorized Worker preview before changing hostnames. Legacy collection aliases are in public/_redirects. Custom domains remain configured separately from the source tree.
