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

The build generates `out/`. The tests verify key homepage headings, links, noindex metadata, lazy images and local asset references. No analytics or Firebase writes are made by the preview. One credential-free read of the public published document refreshes the bundled English homepage after hydration. The working search forms, plan and contact links lead to the live Rigan website; no data is submitted to a new backend.

## Current scope

- English bundled homepage with its existing design, story sections, photos, local fonts and mobile CSS.
- Twelve server-rendered section components, a reusable Photo component and a React client navigation component.
- Existing static asset and responsive ImageKit sources; no generated stock photographs or external framework CDN.
- Live homepage remains the source of truth. English published Firebase homepage overrides, section visibility, signature selection and approved guest stories are now connected read-only; on-demand Japanese, German, Hindi and Spanish homepage switching is implemented; analytics remains pending. The guest gallery link opens the existing live gallery. Other routes still point to the live website; they are not yet implemented in Next.js.
- The preview is marked noindex and has not been deployed.

## Performance gate and migration plan

React/Next.js is not itself a speed improvement. The current proof of concept's initial JS references total approximately 574 KB uncompressed (178 KB locally gzipped); the exported HTML is approximately 85 KB uncompressed (13 KB gzipped). These are build measurements, not live transfer or loading-time results. Optimize dependencies/client boundaries and measure both versions under the same slow-network conditions before any production switch.

1. Verify responsive visuals and mobile menu interaction in a real browser.
2. Homepage language switching and read-only published integration implemented; verify all admin-driven changes in a staging browser.
3. Migrate experience, region, journal, contact and planning pages, preserving canonical URLs and complete translations.
4. Migrate admin only after permissions and upload/enquiry flows are covered by tests. Keep current Firebase, ImageKit and Cloudflare architecture.
5. Run Lighthouse, accessibility, SEO, security and functional regression checks on an isolated staging host. Compare bytes, timings and Core Web Vitals against the optimized HTML site.
6. Only after owner approval, stage a reversible production rollout. Never route live customer traffic to a partially migrated site.

## Published content adapter

The preview GETs only the public `siteContent/published` Firestore document using no credentials and a 1.5-second timeout. Bundled English markup is the fallback. It projects allowlisted home fields, safe photo URLs, eligible featured packages, and approved guest stories; no draft, admin, customer or booking records are accessed. Changed content is read again on page reload, not polled. An alternate built-in featured journey triggers a small generated catalog summary request, built from the canonical root experience data (not its full itineraries). Existing ImageKit URLs retain responsive widths; failed photo replacements revert to the bundled image (guest photos disappear rather than show an unrelated photo). Current browser/staging and speed checks are still required before production.

## Homepage language support

The English static export is the initial view. The switcher loads only the selected language bundle (generated from the existing root locale files and supplemental homepage copy), preserves the locale in the URL and local storage, updates the HTML language, and forwards the language to existing live links and search forms. Japanese and German also read their public published translation documents with a bounded timeout and no credentials. Existing English admin edits without a corresponding translated override remain in English, rather than showing obsolete translated copy. Hindi and Spanish use bundled translations only. Names, contact details and untranslated guest content are not automatically translated. The translated detail routes and admin are still on the live website; browser layout and slow-network verification remain required before deployment.
