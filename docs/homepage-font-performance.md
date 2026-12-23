# Homepage font and brand assets

The homepage uses self-hosted Cormorant Garamond (normal, weights 500–600) and Manrope (normal, weights 400–700) from Google Fonts. Their original SIL Open Font License 1.1 texts are in assets/fonts. All subsets from the Google Fonts CSS response are included; unicode-range selects needed subsets. Existing Japanese and Hindi system fallback behavior is unchanged.

Source CSS: https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500..600&family=Manrope:wght@400..700&display=swap

Font filenames contain a SHA-256 prefix. If updating fonts, preserve the OFL notices, keep the unicode ranges and update the hashed filenames, home.css @font-face declarations, the font preload and the homepage CSS cache version. The site logo source rigan-logo.svg is retained for high-resolution and schema use; the homepage header and favicon use smaller derivatives of that source.

This change does not modify CDN or GitHub Pages cache headers. Fingerprinted asset paths are suitable for long-lived caching if a CDN is configured later. Do not cache admin, authenticated, enquiry or published dynamic content with a blanket cache-everything rule.
