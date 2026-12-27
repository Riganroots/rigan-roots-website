# Phase 10 — mobile performance decision gate

## Verdict

**Keep the existing HTML website live.** The Next.js preview's responsive image derivatives materially reduce local photo sizes, but its modern-browser JavaScript remains significantly larger than the existing HTML site's. Do not merge the preview or switch DNS/deployments until a like-for-like browser and staging test demonstrates a meaningful benefit and production feature parity.

## Measured build inventory

The legacy homepage HTML, styles and directly referenced scripts were retrieved from the repository's main branch. Existing local image copies were used for the comparison. The "before" column is the locally exported Phase 9 preview, and "after" is the Phase 10 static export. All measurements use the same Node gzip calculation (decimal KB, rounded). Modern JavaScript excludes the explicitly noModule fallback script; all script references include it. This is a source/build inventory, not a network waterfall or PageSpeed score.

| Homepage measure | Existing HTML | Next.js before | Next.js after |
| --- | ---: | ---: | ---: |
| HTML, gzip | 6.8 KB | 13.5 KB | 13.4 KB |
| Modern JS references, gzip | 40.5 KB | 146.5 KB | 147.3 KB |
| All JS references including legacy fallback, gzip | 40.5 KB | 186.1 KB | 187.0 KB |
| CSS references, gzip | 14.9 KB | 16.7 KB | 14.9 KB |
| HTML + modern JS + CSS, gzip | 62.3 KB | 176.8 KB | 175.7 KB |
| Distinct default local image URLs, raw | 2,244.8 KB | 2,244.8 KB | 745.9 KB |
| Local image 640w candidate scenario, raw | 2,244.8 KB | 2,244.8 KB | 525.1 KB |

The optimized default local images are about 67% smaller; the illustrative 640w scenario is about 77% smaller. There are 26 lazy image tags out of 27 image tags in each homepage snapshot. These sums count distinct candidate files across the entire page, not all the images loaded initially. The 640w scenario selects the first available candidate at least 640px (or the largest available), not an estimate of a particular browser's image selection. External ImageKit photos, Firebase payloads, analytics requests, fonts, CSS background images, response headers and cache/server behavior are not included in the comparison totals. Actual client transfer size can differ from gzipped file size. The direct live-domain request timed out in this environment, and local Chromium's wrapper could not locate its browser executable; no live timings, Lighthouse scores, visual mobile verification or Core Web Vitals have been measured.

## Changes in this phase

- Generate responsive WebP copies (320px to up to 1600px) of seven existing large local JPG photographs during the Next.js build, keeping original photos intact. Serve the variants with the existing responsive sizes; fall back to the original if a variant fails.
- Retain the existing ImageKit photo links and calculate responsive source lists centrally rather than serializing redundant lists in server component props.
- Load catalog and journey-specific styles with their routes, not on the homepage.
- Correct the main navigation's current-page accessibility state on preview catalog routes.
- Add build-inventory regression tests (interim JS budget, image budgets, WebP dimensions, alt attributes, skip link, labeled controls, navigation state and noindex). These are guardrails, not proof of accessibility or release readiness.

## Repeat the build inventory

From the repository root, build the preview with Node 20.9 or later:

```sh
cd next-preview
npm ci
npm run build
npm test
node scripts/measure-assets.mjs next=out
```

For a legacy comparison, check out a separate copy of main without changing the deployment, and supply its static root:

```sh
node scripts/measure-assets.mjs html=/path/to/main-snapshot next=out
```

## Required browser test before any production rollout

On a computer with a real Chromium browser, install Playwright in a temporary test environment or locally without modifying the dependency lock:

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
```

Serve an unchanged main checkout and the Next.js exported folder from separate local HTTP servers (e.g. port 8000 and 8001). Run the optional browser harness:

```sh
node scripts/browser-audit.cjs html=http://localhost:8000/ next=http://localhost:8001/
```

The harness is provided but could not be executed here. It uses a 390x844 mobile viewport, empty cache, 400 kbit/s down, 150 kbit/s up, 150ms latency, 4x CPU throttling, and three runs per version; it blocks nonlocal requests and non-GET methods to avoid real analytics, uploads or inquiries. It records FCP, LCP, layout-shift sum, load time and resource bytes; these are local lab measurements, not user field metrics. The mobile smoke test checks menu/Escape, Japanese switching, experience detail, planner handoff and local draft. Repeat in a separate approved staging environment with external images and read-only public integrations enabled and compare medians. Review mobile/desktop screenshots, horizontal overflow, interactions, accessibility, actual LCP/CLS and real-device responsiveness (INP requires real interaction observations). No production switch until live URL/SEO preservation, translated details, booking flow, admin auth, actual ImageKit uploads, and a rollback plan have been verified.

Recommended next move: apply the measured image approach to the existing HTML homepage in a separate reviewable PR, then benchmark that smaller public site. Keep the Next.js branch as an independent development experiment unless it demonstrates a clear advantage.
