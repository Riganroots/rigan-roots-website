# Rigan Roots & Routes — Next.js development preview

**Experimental branch only. Do not merge this preview into the production deployment or change GitHub Pages settings.** The root HTML site, live Firebase admin, forms, and Cloudflare/ImageKit workers remain unchanged.

## Run locally

From the repository root:

```sh
cd next-preview
npm ci
npm run dev
```

Open http://localhost:3000. Requires Node.js 20.9 or later. The asset preparation script copies only the referenced existing root assets and styles into the preview's ignored public folder. The Next.js 16.5.3 App Router exports static files; no Next.js server is required for the exported preview.

```sh
npm run build
npm test
```

The build generates `out/`. The tests verify key homepage headings, links, noindex metadata, lazy images and local asset references. No analytics or Firebase requests are made by the preview. The working search forms, plan and contact links lead to the live Rigan website; no data is submitted to a new backend.

## Current scope

- English bundled homepage with its existing design, story sections, photos, local fonts and mobile CSS.
- Twelve server-rendered section components, a reusable Photo component and a React client navigation component.
- Existing static asset and responsive ImageKit sources; no generated stock photographs or external framework CDN.
- Live homepage remains the source of truth. Published Firebase overrides, guest gallery, locale switching and analytics are intentionally not migrated in this first proof of concept. Other routes still point to the live website; they are not yet implemented in Next.js.
- The preview is marked noindex and has not been deployed.

## Performance gate and migration plan

React/Next.js is not itself a speed improvement. The current proof of concept's initial JS references total approximately 574 KB uncompressed (178 KB locally gzipped); the exported HTML is approximately 85 KB uncompressed (13 KB gzipped). These are build measurements, not live transfer or loading-time results. Optimize dependencies/client boundaries and measure both versions under the same slow-network conditions before any production switch.

1. Verify responsive visuals and mobile menu interaction in a real browser.
2. Implement read-only, sanitized Firebase-published content and language data with fallback; preserve admin editing and guest gallery behavior.
3. Migrate experience, region, journal, contact and planning pages, preserving canonical URLs and complete translations.
4. Migrate admin only after permissions and upload/enquiry flows are covered by tests. Keep current Firebase, ImageKit and Cloudflare architecture.
5. Run Lighthouse, accessibility, SEO, security and functional regression checks on an isolated staging host. Compare bytes, timings and Core Web Vitals against the optimized HTML site.
6. Only after owner approval, stage a reversible production rollout. Never route live customer traffic to a partially migrated site.
