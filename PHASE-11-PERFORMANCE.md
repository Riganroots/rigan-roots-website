# Production homepage performance — phase 11

Scope: the existing static HTML homepage, not the Next.js development preview.
Seven repository-owned photos now have local responsive WebP variants at 320,
640 and 800 pixels. The canonical JPEG remains the fallback and the widest
candidate; no stored admin URLs, original photographs, routes, styles, copy,
analytics, Firebase or translation files are changed. The existing lightweight
Poon Hill hero and its preload are unchanged. Existing width-only ImageKit
transformations are also used on approved guest-story images; URLs with
unrecognized transformations remain untouched.

## Static photo inventory (not a measured page load)

| One candidate per distinct localized JPG | Bytes | Reduction |
| --- | ---: | ---: |
| Original JPG files | 2,203,581 | — |
| 320w | 139,240 | 93.7% |
| 640w | 483,940 | 78.0% |
| 800w | 704,692 | 68.0% |

Actual browsers select based on layout, DPR, viewport and caching; photos
below the fold are lazy loaded. The measurements exclude external media, fonts,
scripts, the unchanged hero and logo. Photos with admin overrides can differ.
This is not an estimate of load time or a Core Web Vitals benchmark.
The three sets add 1,327,872 bytes of repository assets, not a mandatory download.

## Verification

Run from repository root:

    node --check homepage-content.js
    node --test tests/home-responsive-photos.test.cjs

The six tests cover static candidates, image budgets, approved ImageKit URL
handling, admin photo changes and fallback, and the existing original photo
and hero behavior. The HTML was also compared against the prior version after
removing the nine added srcset/sizes pairs and script version change.
All original JPEG hashes were compared against the source GitHub commit.

## Browser checks after deployment

On a private/incognito browser, use a 390px mobile viewport and throttled
network; scroll through the full homepage. Check image requests/currentSrc,
cropping and failed requests. Repeat at desktop width and select Japanese
and German; confirm nav, featured links, enquiry links and published photos.
Check a dashboard-selected photo (and a known broken URL only in staging)
without changing published content. Compare Lighthouse and real-user Web
Vitals before/after. No real-browser timings claimed in this phase.
Hosting cache policies and broader catalog performance were not changed.
