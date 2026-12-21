# egm-lalocura

La Locura: a classroom feedback and engagement tool for first-grade classrooms. See `Docs/egm-lalocura-plan.md`.

## Develop

```
npm install
npm run dev
```

## Scripts

`npm run lint` · `npm run format` · `npm run build` · `npm run e2e` (needs `npx playwright install chromium` once)

## Deploy

Static bundle in `dist/`, base path `/` (custom domain `lalocura.egmzone.com`, via `public/CNAME`; DNS: CNAME `lalocura` → `egomezm.github.io`), hash routing (no SPA fallback needed). Pushes to `main` deploy to GitHub Pages via Actions; Pages is enabled with source "GitHub Actions".
