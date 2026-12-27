# Phase 13 — Live production performance baseline

Audit date: 27 December 2026, 9:39 PM Nepal time (PageSpeed report).
Production source: merge of PR #101, commit 31ab4f5aa88b8126bf98c3f2dc942fc488686302.
Tested homepage: https://riganrootsroutes.com/

## Google PageSpeed Insights — live homepage

[Mobile report](https://pagespeed.web.dev/analysis/https-riganrootsroutes-com/sxeogah22g3rar9s5mqzj0?form_factor=mobile)
| [Desktop report](https://pagespeed.web.dev/analysis/https-riganrootsroutes-com/sxeogah22g3rar9s5mqzj0?form_factor=desktop)

| Lighthouse metric | Emulated mobile | Emulated desktop |
| --- | ---: | ---: |
| Performance | 100/100 | 100/100 |
| Accessibility | 100/100 | 100/100 |
| Best practices | 100/100 | 100/100 |
| SEO | 100/100 | 100/100 |
| First Contentful Paint | 0.9 s | 0.2 s |
| Largest Contentful Paint | 0.9 s | 0.2 s |
| Total Blocking Time | 0 ms | 0 ms |
| Cumulative Layout Shift | 0 | 0 |
| Speed Index | 0.9 s | 0.4 s |

Lighthouse 13.9.0; one initial-load lab session per device profile. Mobile:
emulated Moto G Power, slow 4G throttling. Desktop: custom throttling. Scores
and measurements can vary and do not establish actual visitor experience.
Both reports displayed **No Data** under real-user experience (Chrome UX
Report); field LCP, CLS and INP are therefore not established. Automated
accessibility, best practices and SEO scores are not a security audit or a
guarantee of compliance, indexing or rankings. The API quota was exhausted;
the normal Google web interface successfully produced the report.

## Remaining opportunities reported by Lighthouse

| Estimated opportunity | Mobile | Desktop |
| --- | ---: | ---: |
| Efficient cache lifetimes | 531 KiB | 537 KiB |
| Improve image delivery | 302 KiB | 363 KiB |
| Render-blocking requests | 120 ms | 30 ms |

Figures are estimates, not measured additional savings, and may overlap.
Live HTTP responses advertised `Cache-Control: max-age=600` (10 minutes) and
ETags. HTML and JavaScript were gzip-compressed. This is suitable for fresh
content but limits reuse of versioned static assets on repeat visits.
Do not change domain nameservers or broadly cache HTML, admin, checkout,
personalized pages or Firestore responses. Consider targeted longer CDN
TTL only for immutable/versioned WebP and font assets, with an explicit
rollback and cache purge mechanism; no hosting changes were made in this audit.

The most substantial remaining mobile-image opportunities included
himalayan-village-home-v1-800.webp (102 KiB estimated), shey-phoksundo-home-v1-640.webp
(64.8 KiB), everest-view-trek-home-v1-640.webp (49.6 KiB) and
pokhara-home-v1-800.webp (31.7 KiB). Some uploaded ImageKit photo URLs lack
responsive transforms; consider adding safe width-only candidates for approved
owned uploads and testing the resulting crops before deployment.

## Production smoke checks

All 12 sampled live GET requests returned HTTP 200: homepage, experiences,
regions, a detail page for Poon Hill and Kathmandu Valley, the catalog helper,
localization script, optimized Pokhara photo, original Pokhara JPG, Poon Hill
hero, robots.txt and sitemap.xml. The optimized Pokhara 640w image transferred
61,954 bytes compared with 164,481 bytes for its original JPEG (62.3% smaller).

Static link audit: 98 distinct same-origin links/assets extracted from the five sampled HTML documents (excluding private admin, staff, booking, quote and trip routes); every HEAD request succeeded with a 2xx/3xx response. This does not validate every dynamically generated link or third-party photo.

Actual desktop browser (1363 × 936):
- Regions catalogue rendered six classic destinations. The selected Pokhara and
  Everest images were their 640w WebP assets and loaded successfully; lower
  cards had not yet loaded, consistent with native lazy loading.
- Experiences catalogue rendered seven signature cards; no horizontal
  overflow was observed in the checked desktop listing/detail views.
- Japanese and German language switches rendered translated first-card title
  and description. **Gap:** the main Experiences heading remained English.
  The individual Live Like a Nepali detail rendered three gallery photos,
  seven itinerary entries, and German title, overview and itinerary text.
- No enquiry, booking or payment was submitted. Admin was not changed or tested
  in the live account; no full mobile visual QA or exhaustive content audit
  was performed. The mobile Lighthouse run is an emulation, not a physical
  phone test.

## Recommendation

Keep the current lightweight HTML production architecture. Prioritize
translation completeness, selective image compression and safe caching before
considering a framework migration. Retest Lighthouse after substantive changes,
monitor real-user metrics when Search Console/CrUX has enough data, and use
real phones with slow connections for visual and functional QA.
