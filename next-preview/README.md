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

The build generates `out/`. The tests verify key homepage headings, links, noindex metadata, lazy images and local asset references. No analytics or Firebase writes are made by the preview. One credential-free read of the public published document refreshes the bundled English homepage after hydration. Search forms lead to the preview catalog; journal, plan and contact links open preview pages. The final live enquiry handoff uses the original website. No data is submitted to a new backend.

## Current scope

- English bundled homepage with its existing design, story sections, photos, local fonts and mobile CSS.
- Twelve server-rendered section components, a reusable Photo component and a React client navigation component.
- Existing static asset and responsive ImageKit sources; no generated stock photographs or external framework CDN.
- Live homepage remains the source of truth. English published Firebase homepage overrides, section visibility, signature selection and approved guest stories are now connected read-only; on-demand Japanese, German, Hindi and Spanish homepage switching is implemented; analytics remains pending. The guest gallery link opens the existing live gallery. Experience, region, journal, contact and plan routes now have preview implementations; other routes still link to the live website.
- The preview is marked noindex and has not been deployed.

## Performance gate and migration plan

React/Next.js is not itself a speed improvement. Phase 10 measured the existing HTML homepage against the exported preview. Modern JS references are approximately 40.5 KB gzipped for HTML versus 147.3 KB for Next.js, while responsive WebP copies reduce the preview's default local photo inventory by about 67%. These are static file measurements, not live loading times. See [PERFORMANCE.md](PERFORMANCE.md) for measurement scope, repeatable scripts, and the required browser/staging gate. Keep the live HTML website unchanged until that gate is satisfied.

1. Verify responsive visuals and mobile menu interaction in a real browser.
2. Homepage language switching and read-only published integration implemented; verify all admin-driven changes in a staging browser.
3. Experience, region, journal, contact and planning previews implemented. Verify canonical URLs and multilingual coverage before rollout.
4. Admin rehearsal and source-level/mock security checks implemented. Migrate authenticated administration only after deployed permission, upload and enquiry flows are covered by staging tests. Keep current Firebase, ImageKit and Cloudflare architecture.
5. Run Lighthouse, accessibility, SEO, security and functional regression checks on an isolated staging host. Compare bytes, timings and Core Web Vitals against the optimized HTML site.
6. Only after owner approval, stage a reversible production rollout. Never route live customer traffic to a partially migrated site.

## Published content adapter

The preview GETs only the public `siteContent/published` Firestore document using no credentials and a 1.5-second timeout. Bundled English markup is the fallback. It projects allowlisted home fields, safe photo URLs, eligible featured packages, and approved guest stories; no draft, admin, customer or booking records are accessed. Changed content is read again on page reload, not polled. An alternate built-in featured journey triggers a small generated catalog summary request, built from the canonical root experience data (not its full itineraries). Existing ImageKit URLs retain responsive widths; failed photo replacements revert to the bundled image (guest photos disappear rather than show an unrelated photo). Current browser/staging and speed checks are still required before production.

## Homepage language support

The English static export is the initial view. The switcher loads only the selected language bundle (generated from the existing root locale files and supplemental homepage copy), preserves the locale in the URL and local storage, updates the HTML language, and forwards the language to existing live links and search forms. Japanese and German also read their public published translation documents with a bounded timeout and no credentials. Existing English admin edits without a corresponding translated override remain in English, rather than showing obsolete translated copy. Hindi and Spanish use bundled translations only. Names, contact details and untranslated guest content are not automatically translated. The admin is still on the live website; browser layout and slow-network verification remain required before deployment.

## Phase 7 — experience and destination catalog

The static preview exports /experiences/, /experiences/detail/?experience=ID (also id=ID), and /regions/?region=SLUG, preserving the root site query contracts and region aliases. Lists pre-render from the canonical 47 experiences and 40 regions; selected trip detail loads one JSON record after hydration. The builder reads the existing experience enrichment and destination sources, not a new editor or database. Existing public published edits, new complete custom entries and hidden destinations are read with a bounded, credential-free GET; no Firebase writes. Existing photos (including local repository photo paths) are served from the live site or original ImageKit URLs, with responsive ImageKit sources and fallback space. Quotation links open the preview journey planner, with the final handoff to the live planning page. Obsolete bundled prices are not exposed. Routes remain noindex.

Localized detail bundles are fetched only for the selected trip and language. Japanese/German public edits override bundled copy; existing practical translations and English fallback remain in use when existing sources do not translate a field. Hindi/Spanish destination and detailed trip coverage is incomplete in the original sources. No machine-translated admin text is invented. Print opens the browser print dialog (including itinerary steps); a dedicated downloadable branded PDF, embedded maps, full legacy search parity, and actual browser/mobile and slow-network tests remain pending. Query-based details are client-rendered in this static preview, so production SEO rendering is not yet ready.

## Phase 8 — journal, contact and journey planning

The build reads the three existing editorial guides in English, German and Japanese directly from their canonical root HTML sources. Nine full articles and three journal hubs are exported at their original paths, plus /journal/article/?article=ID for public dashboard articles. The existing /regions/detail/?region=SLUG alias is also exported. Approved and visible dashboard posts are fetched from the public published document only; entries with incomplete enabled editions or unapproved/external covers are excluded. CMS body text is rendered as text and optional headings, not arbitrary HTML. The Hindi and Spanish interface is translated; the journal falls back to English where the original edition is unavailable.

The preview contact page uses existing public contact settings from site-config.js; the preview journey planner uses the current catalog and published edits. No personal details are collected in the preview. The final live enquiry link deliberately forwards only validated experience/region IDs and language to the original /plan/ form; contact enquiries open the original /contact/ form. Formspree, WhatsApp enquiry behavior, booking approval and deposits remain on the live site without modifications. Final production form migration and end-to-end submissions must be tested separately in an approved staging environment. All preview routes are noindex; no live traffic is redirected. The home hero preload is no longer applied to every route.

## Phase 9 — admin workspace rehearsal

Open **/admin-preview/** after running the development preview locally. This route is deliberately separate from the existing authenticated /admin/ route and is not linked from public navigation. It uses build-time, public-only fixtures from the canonical experience, region, translation and homepage sources. It never reads Firebase drafts, booking/customer records, or the actual admin session. The workspace supports creating sample packages, destinations and journal articles, editing homepage blocks, editing English/Japanese/German text, selecting existing public photos, preparing local cover/gallery photos, adding itinerary days, a responsive visitor preview, a completeness checklist, and downloadable draft notes. Drafts are held in memory in the current tab; refresh discards them. Notes are not a Firebase import file; local image object URLs are excluded and image files must be selected again in the live editor. Local sample fields do not implement every production CMS constraint. No publication, upload, credentials, payment, or private data access is available in the rehearsal. Real changes remain in the existing authenticated live dashboard.

The local photo helper checks MIME and file signatures, decodes in the browser, resizes to at most 1920 pixels on the long side and exports a JPEG below 5 MB, with bounded smaller-dimension/quality retries. Local object URLs are released on replacement or unmount. This helper is independent of the deployed uploader and is not a production upload replacement; actual browser decoding and large-image tests are pending.

### Source-level security review (not a deployment audit)

- Existing Firestore rules restrict draft reads and content writes to active administrators; public published documents are separately allowlisted. Existing English and translation editors use revision-checked transactions. These are source inspections, not proof of the deployed rules or authorization behavior.
- Existing Cloudflare ImageKit Worker restricts origins, checks a Firebase token via Google and verifies the active admin record, bounds the upload body at 5 MB, checks image signatures, keeps the private ImageKit key in the Worker environment, and validates the returned ImageKit URL. Mocked requests test denied origin, missing token, inactive admin, bad signature, oversize body and a simulated successful upload. No actual provider call or Firebase write occurs.
- Before production integration: verify deployed rules in Firebase Emulator/staging, test unauthorized and authorized uploads with test accounts, confirm secrets are rotated (especially any key previously shared in chat), test concurrency and publication rollback, and perform the browser/mobile/low-bandwidth audit. No live secrets or deployment settings were changed.

## Phase 10 — static performance and regression checks

See [PERFORMANCE.md](PERFORMANCE.md). The seven local photo derivatives are generated with pinned build-only Sharp, and original root assets remain intact. The modern JS inventory is still larger than the HTML version. A real browser is required before assigning performance scores or deciding to replace production.
