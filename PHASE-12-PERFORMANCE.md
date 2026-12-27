# Phase 12 — Catalog and destination performance

**Scope:** existing production HTML, not Next.js. Phase 11's image assets are
reused without adding duplicate photos. No change to Firebase, published admin
data, IDs, routing, pricing, booking, analytics or translation text.

## Changes

- Destination listing card backgrounds are native lazy, asynchronously decoded
  images. Absolute cover sizing keeps the existing center crop, text and gradient
  overlay; the existing card container still determines the layout.
- Experience listing cards, detail side/related photos, and destination detail
  cover/related photos use known responsive candidates from Phase 11 or the
  established width-only ImageKit URLs in Rigan's own account. Unknown URLs and
  transformations stay unchanged. Canonical src and SEO photo URLs are retained.
  On errors, retry the canonical source before the original fallback behavior.
  The experience hero and primary gallery image retain the same original URL
  (avoiding an extra download of the same photo).
- Four public pages no longer eagerly request the JA/DE translation defaults.
  English and HI/ES do not request it; JA/DE load it once on demand. Other
  pages with existing eager defaults continue to work. Site content and
  language switching are otherwise unchanged. A version on edited script URLs
  helps avoid mismatched stale cached copies. No server cache policies are changed.

## Static measurement (gzip, cold English visit)

Combined gzip byte totals for the changed page HTML and affected JS, including
the removed defaults before and the new shared helper after. Other assets are
unaffected and omitted. These are local approximations, not network timings.

| Page | Before bytes | After bytes | Bytes saved |
| --- | ---: | ---: | ---: |
| Experiences | 32,966 | 18,577 | 14,389 |
| Experience detail | 37,083 | 22,745 | 14,338 |
| Regions | 30,179 | 15,857 | 14,322 |
| Region detail | 23,061 | 8,714 | 14,347 |

The excluded translation defaults file is 47,738 raw bytes (~15.8 KB gzip)
before local helper overhead. A repeat visit may already have it cached.
Actual image selection/download savings vary with viewport, DPR and published
content. No Lighthouse or real-user Core Web Vitals values are claimed.

## Verification

    node --check catalog-media.js
    node --check content-localization.js
    node --check region-detail.js
    node --test tests/catalog-performance.test.cjs

Tests check inline syntax, candidate existence, approved URL transforms, fallback,
stale srcsets, destination image layering, on-demand real JA/DE defaults (with
network and other locale script loads simulated), English/HI/ES and homepage fallback.

After deployment, use a cold browser profile and a 390px mobile viewport with
network throttling on /experiences/, /regions/, and one detail URL of each type.
Scroll to images, check currentSrc and requests, test filters, links, English,
Japanese and German, and review admin-selected photos using already published data.
Compare the results with the prior version in Lighthouse/DevTools, including LCP,
CLS and INP from field data when available. Inspect actual Cache-Control headers
before changing GitHub Pages or any CDN settings. Browser execution was blocked
in the local environment (Chromium executable missing); no visual/device or live
cache test was performed.
