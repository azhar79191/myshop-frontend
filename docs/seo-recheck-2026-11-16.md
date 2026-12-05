# SEO, AI search and reload recheck — 16 November 2026

Changes are local. They have not been pushed or deployed. This report extends the earlier implementation notes and distinguishes automated results from checks requiring account access or human evidence.

## Observed live site

Read-only HTTP requests checked **all 46 sitemap URLs** and **all 10 discovered JavaScript/CSS assets**. They returned 200, with no Vercel challenge observed for these requests. The earlier PDF's 403/challenge failures were not reproduced. This does not establish how every verified crawler is handled by the hosting firewall.

The current deployment still has the older HTML: missing server header/footer and skip links, incomplete share metadata, startup content hiding, and some overlong or thin descriptions. Across the 46 pages, 218 of the 736 repeated HTML assertions failed; these are repeated checks, not 218 distinct vulnerabilities. `/llms.txt` and `/.well-known/security.txt` returned 404. An unknown page correctly returned 404 with noindex.

Raw results are in `test-artifacts/live-seo-recheck.json` (ignored local artifact).

## Changes from this recheck

1. **Visitor-controlled PWA updates:** workers wait for a “Reload when ready” choice. A controller change, background tab, or ordinary focus change no longer automatically reloads the page. Unsaved forms and active editing block that choice until safe. First installation does not reload. Update checks are throttled to hourly instead of every minute; failed registration cleans up its listeners.
2. **Visible content during startup:** removed the `app-starting.js` script and content-hiding style. Public server HTML stays available while route code loads. The preserved fallback matches both the path and query, preventing one category's content appearing while another route loads.
3. **Independent resource loading:** settings, catalogue, brands, gallery and other public data publish as each request settles. Slow or failed unrelated requests no longer hold up all results. Featured products use their own loading flag. Default/custom categories remain available even when a category request fails.
4. **Refresh bootstrap:** public catalogue results, featured products, brands and gallery can reuse the records already returned by the server. Catalogue reuse checks language/path, filters and freshness. Product responses also carry the public settings snapshot, avoiding a theme/settings flash. Explicit refreshes still request new data.
5. **More complete server content:** Home can include actual featured-product links; Brands includes actual brand entries and catalogue links; Media includes actual captions and responsive preview images. Product availability filtering now agrees between server and client catalogue requests. Server requests fetch settings and page records concurrently.
6. **Metadata:** normalized description text, bounded long descriptions at a word boundary, expanded short descriptions with factual enquiry context, and added distinct paginated catalogue titles. Canonical origin validation permits an explicitly configured production hostname while rejecting loopback and obvious Vercel Git-preview hosts.
7. **Failure resilience:** the outer error boundary's Home link works without router context. Disabled browser storage no longer prevents all public API requests or crashes an admin authentication check; missing credentials fail closed. This is resilience work, not a replacement for HttpOnly-session architecture.
8. **Deployment hygiene:** local PDF renders, test outputs, editor files, environment files and unwanted launchers are excluded from Vercel uploads.
9. **Repeatable checks:** added `npm run check:live-seo` and `npm run preview:routes`. The preview is a loopback-only test harness for the existing Vercel handlers, not a new production server.

## Verification matrix

| Check group | Result and scope |
| --- | --- |
| Sitemap HTTP URLs | Live: 46/46 returned 200. Updated local production-route preview: 50/50 returned 200, including the four new localized policy URLs. |
| Page metadata and semantics | Updated preview passed 800/800 assertions: one title, description bounds, one canonical, canonical host/path, one H1, one main, document language, server header/footer, privacy/terms links, skip link/target, share tags, language alternatives, parseable schema, no loopback schema URLs, visible startup content and image alt attributes. |
| Bundled JavaScript/CSS | 10/10 discovered assets returned 200 on the live site and updated production-route preview. After the final rebuild, all 99 checked local HTML/module/CSS/font references resolved to existing build files. |
| Crawl/discovery files | Updated preview returned correct types and 200 for robots.txt, sitemap.xml, llms.txt and security.txt. The two new text files are not yet live. |
| Unknown paths | Updated preview returned a real 404 with noindex. Existing route tests also verify private/admin handling. |
| Canonicals, language links and pagination | Automated tests cover tracking removal, preserved canonical pagination/categories, reciprocal English/Urdu URLs, and distinct page-number titles. |
| Structured business/product/FAQ data | Automated tests cover escaping, valid public business details, matching visible FAQ/policy values, real offer prices and ratings, and omission of unconfirmed return/shipping promises. |
| Reloads and update lifecycle | Automated tests cover explicit approval, waiting-worker activation, first installation, another tab changing the controller, dirty forms, hidden pages, throttling, disposal and failed registration. |
| Catalogue hard reload | Chrome production preview retained the Fertilizers category and all three returned products across a direct reload. No console errors were observed in that sample. |
| Mobile / Urdu | Direct entry and reload of an Urdu product page were checked at a requested 390px phone viewport. Measured content width equalled viewport width, with no horizontal overflow or console errors in the sample. This is not all-browser/all-device certification. |
| Public data resilience | Tests cover stalled resources, rejected requests, catalogue filter/language mismatch, stale bootstrap rejection, disabled storage and preservation of useful server HTML. |
| Forms, quote retries, media and existing workflows | Included in the full existing regression suite. No live customer enquiry, email, WhatsApp message, purchase or production admin save was submitted. |
| Tests/lint/build | Final frontend suite: 104 passing tests. ESLint, diff whitespace checks and the production/PWA build passed on the final source. |
| Security/dependencies | Existing security/header/cache tests remain in the suite. The previous dependency audit recorded four low build-tool advisories and no moderate/high/critical entries; no new dependency was installed in this recheck. |

Raw updated-route results are in `test-artifacts/local-seo-recheck.json`. These HTTP checks used the real public API with the locally built frontend; they do not represent a deployment to Vercel.

## Checks that remain open

These are not marked passed merely because an audit requested them:

- Deploy the frontend and the earlier backend settings changes, then run `npm run check:live-seo` again and inspect indexing in Search Console/Bing. The current deployment does not contain the local fixes.
- Review verified-bot behavior and logs in Vercel. Normal HTTP requests passed today; do not disable general protections based only on the older report.
- Confirm actual business identity, registration/tax numbers, credentials, Google Business Profile, social profiles and public email. The admin fields are ready; no identity, credential or third-party endorsement was invented.
- Supply manufacturer sources, accurate unique descriptions, translations and original images for each real product. Code cannot establish those facts or generate genuine customer reviews.
- Review privacy retention, processor details, delivery/refund terms and any enabled analytics consent flow against actual business practice. Editable text and schema do not certify legal compliance.
- Migrate the existing persistent bearer-token login to a coordinated same-origin/HttpOnly session design if completing the token-storage recommendation. This recheck does not claim that architecture was changed.
- DNSSEC, CAA, IPv6 and mail authentication require an owned domain/provider account. The business cannot change the `vercel.app` parent DNS.
- Confirm backups/restores, inbox delivery, account MFA/ownership, licenses, monitoring, analytics receipt, real-device compatibility and independent profiles with the relevant accounts and evidence.
- Google's external mobile PageSpeed request was **not executed**: automatic approval review could not complete because its usage limit was reached. No Lighthouse or Core Web Vitals score is claimed. HTTP timings and a browser screenshot are not substitutes for those measurements.

Optional report suggestions such as a blog, dark mode, third-party heatmaps, paid monitoring, Wikidata and Wikipedia entries are not silently installed or fabricated. They require a real ongoing use case or evidence of eligibility.

## Guidance used

[Google's AI-search guidance](https://developers.google.com/search/docs/appearance/ai-features) emphasizes crawlable, useful text, internal links, a good page experience and schema matching visible content. No special AI file or special AI schema is required. The improvements above address those foundations; they do not guarantee a ranking, indexing decision or audit score.
