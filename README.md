# Toolora
Free image & PDF tools. React + TypeScript + Tailwind + Vite. All processing runs in the browser; files are never uploaded.

## Status: UNVERIFIED
This code was written in a sandbox with no network access. `npm install`, `npm run build`, `npm test` and every tool have **not been run**. Expect to fix small type or dependency errors on first build. Work through the checklist below before launch.

## Setup
```
npm install
cp .env.example .env   # set site URL, contact, business name
npm run dev            # local dev
npm test               # unit tests
npm run build          # generates sitemap, type-checks, builds to dist/
```
## Deploy to Vercel
Push to GitHub, import the repo in Vercel (framework: Vite, build `npm run build`, output `dist`). Set the `VITE_*` env vars. `vercel.json` handles SPA routing. Set `VITE_SITE_URL` to your real domain *before* building so sitemap/canonicals are correct.

## Known limitations
- SPA: SEO tags are set client-side. Googlebot renders them; other crawlers may not. Add prerendering later for stronger SEO.
- PDF Compressor rasterizes pages (text becomes an image); it refuses to output a larger file.
- Cropper, Organizer and Splitter use numeric/text input, not a visual editor. No bulk ZIP download.
- `pdf.ts` imports a Vite worker URL, so the pdf-lib roundtrip test skips itself under plain Vitest unless the import resolves; run those flows manually.
- Image processing tests need a browser (canvas); verify manually.
- Privacy/Terms pages are templates, not legal advice. Ads are disabled (`src/config/ads.ts`); add consent handling before enabling.

## Manual QA checklist
For each tool: valid file → output downloads and opens; wrong type renamed to .pdf/.jpg → rejected; empty file; file over limit; corrupted PDF; mobile width; dark mode; keyboard-only upload (Tab, Enter).
