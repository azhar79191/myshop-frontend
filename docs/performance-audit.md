# Performance and accessibility review — 2026-11-04

Reviewed the deployed English homepage with Lighthouse 13.6.0 and scanned the public page types in English and Urdu, plus login, password recovery, and one real product detail page in each language. Authenticated admin screens were not exercised.

Changes:

- Serve uploaded logos at the rendered resolution using modern Cloudinary formats; optimize brand and About imagery.
- Compress the hero photograph, align responsive candidates with its layout, and preload the matching hero from server-rendered home HTML.
- Mount lower homepage sections near the viewport instead of downloading and running all sections immediately.
- Show initial page and hero content without opacity entrance delays.
- Replace continuous WhatsApp JavaScript animations and the spring scroll indicator with lighter controls.
- Replace testimonial resize geometry reads with a media-query listener.
- Name testimonial, review-rating, and crop-tip buttons; translate new labels into Urdu.
- Correct field identifiers, autocomplete attributes, form label associations, the rating fieldset, and brand image dimensions.

Verification:

- Full test suite: 66 passed. Final focused rendering, image, and translation checks: 15 passed.
- Production build and changed-file ESLint checks passed.
- Final browser checks across 25 routes found no unnamed buttons, runtime exceptions, or horizontal overflow. All pages were clear of captured DevTools issues after the product rating fieldset was corrected (product pages rechecked separately).
- These browser checks inspect rendered pages and accessibility trees; they are not 25 complete Lighthouse performance audits.

Final local production homepage Lighthouse result:

| Measure | Result |
| --- | --- |
| Performance | 71 |
| Accessibility | 100 |
| Best practices | 100 |
| Speed Index | 2.5 s |
| Largest Contentful Paint | 5.1 s |
| Total Blocking Time | 410 ms |
| Cumulative Layout Shift | 0.001 |
| Image delivery estimated savings | 17 KiB |

The deployed baseline in this session reported 361 KiB of image savings and failed the button-name audit. Its minification and DevTools-issues audits passed. The local result passes both button-name and DevTools-issues audits.

Local and deployed timings are not a controlled before/after comparison: hosting, server-rendered content, network conditions, and cache state differ. LCP and blocking time still have room for improvement. Re-audit the deployed build after release before claiming a production Speed Index improvement. No deployment was performed.

Reports are written under ignored `test-artifacts/`. Reusable browser scan: `node scripts/audit-public-pages.mjs`; set `AUDIT_URL` and `AUDIT_OUTPUT` to target a production preview. Optional route arguments run focused checks.
