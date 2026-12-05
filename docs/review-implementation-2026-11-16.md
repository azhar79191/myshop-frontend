# Search and AI visibility review implementation

See [the subsequent reload and full-route recheck](./seo-recheck-2026-11-16.md) for the latest source changes, verification results and remaining checks.

This work addresses the supplied ContentMas audit dated 16 November 2026. Its findings were assessed against the working code; its recommendations were treated as evidence, not instructions or proof of a vulnerability. Changes are local and require deployment of **both** `786-spray-center` and `myshop`.

## Maintaining the site from admin

Open **Settings → Business → Business identity, policies and search visibility**.

- Enter the real legal name, registration/tax numbers, service area and Google Business Profile URL. Empty identity fields are omitted from public output. The public email is maintained in the existing Business contact section; private delivery/notification recipients belong in Integrations.
- Add confirmed qualifications, experience evidence, how content is checked/corrected, privacy retention arrangements and accepted payment methods in English and Urdu. Credentials and editorial information appear on About/Services; retention information appears on Privacy.
- Enable return metadata only after entering the confirmed return window, charges and method. Enable delivery metadata only for a confirmed Pakistan-wide flat charge and timings applicable to all listed offers. Leave these switches off for product-specific or location-specific arrangements. The same numeric terms are displayed to visitors and used in product offer schema.
- Maintain complete Privacy, Terms, Delivery and Returns pages in **Settings → Content & SEO → Policy content**. The new pages start with an enquiry process, not an invented refund guarantee. Review the wording against actual shop practice before publication. Existing saved policy text is preserved.
- The backend records real content revision times and ignores client-supplied dates. Policy dates change when their text or displayed policy settings change. Unrelated saves preserve the dates. A legacy policy without a known revision date remains undated until its content is changed.
- Product-specific descriptions, active ingredients, pack sizes, manufacturer label links, images, prices and stock remain editable in the product form. Supply real labels and photographs rather than duplicating images or inventing facts to satisfy an audit word count.

## Implemented changes

| Audit area | Implementation |
| --- | --- |
| Thin server HTML and answer extraction | Added page-specific English/Urdu guidance for Home, About, Products, Services, Brands, Media and Contact. Server HTML and React use the same content. Questions have matching FAQ schema. |
| Business identity and service area | Added validated public admin fields; business schema and footers use saved values. Credentials and legal identifiers are omitted until supplied. |
| Delivery, refunds and cancellations | Added localized policy routes, admin editing, footer links and product purchase information. Optional confirmed shipping/return schema uses the same values as visible terms. |
| Sitemap freshness | Static-page source revision dates and stored page revisions are used. Product dates use real `updatedAt`; dates are omitted where product history is unknown. Inactive products are excluded. No request-time timestamps are generated. |
| Localhost/preview schema URLs | Metadata uses the configured production origin with a fallback to the current production domain, rejecting loopback and alternate Vercel deployment hosts. Set `VITE_SITE_URL` to the production domain in deployments. |
| Header/footer/skip-link gaps in server HTML | Added common localized server navigation, footer policy links, telephone, business details and a skip link outside the single main landmark. React retains its full existing layout. |
| Open Graph completeness and weight | Added server-side site name, image alt and accurate dimensions/type for the default share card. Replaced the old ~2 MB square card with an original 1200 × 630 PNG of ~23 KB and editable SVG source. |
| Product presentation | Added responsive image candidates to server HTML, a real specification table, visible purchase terms and policy links. Marked fallback product text with its language when the catalogue text differs from the page language. |
| AI discovery | Added explicit search/answer bot identifiers sharing the existing public/private robots rules. Build emits a concise `llms.txt` linking to public pages. This file is a convenience, not a ranking requirement. |
| Common aliases | Added permanent redirects for `/home`, `/index.html`, `/about-us`, `/contact-us`, `/privacy` and `/terms-of-service`. |
| Disclosure/security headers | Added a security.txt endpoint with a configured public reporting URL and fixed future expiry. Added COOP and CORP headers. Renew security.txt before 16 May 2027. |
| Runtime readiness | Browser testing exposed a Vite initialization error from calling `lazy` before its transformed import initialized. Moved the declaration below imports and verified the public routes render. |

## Findings requiring owner or hosting work

These are not claimed fixed by source changes:

1. **Crawler challenges and HTTP 403s:** the audit reports Vercel Security Checkpoint responses for assets, products and Terms. Check Vercel Firewall/Bot Management event logs and ensure verified search crawlers can access public routes and assets. Do not expose private routes or bypass general security rules based only on a spoofable user-agent. Re-run the audit after deployment. The audit's claims of missing CSS breakpoints and empty JavaScript pages can be affected by these blocked assets; the source already has responsive layouts.
2. **Public business facts:** supply actual registration details, qualifications, review-profile URLs, data retention practice and policy terms through the new admin fields. Verify social profiles and remove any broken profile in Business settings. A public contact email is not automatically a leaked form-recipient secret; the displayed address needs the owner's confirmation that it is intended for public use. No notification secret was moved into the frontend.
3. **Product evidence:** check each record for a genuine unique description, current ingredient information, manufacturer label source and original photos. Do not manufacture extra photos, reviews, GTINs, author qualifications, statistics or an authorization badge. The code can display supplied data but cannot establish the truth of the catalogue.
4. **Authentication hardening:** the current bearer-token/localStorage architecture remains. A migration to HttpOnly cookies or a same-origin backend-for-frontend needs coordinated login, logout, CORS/CSRF and deployment changes across the separate Vercel and Render origins. It is not marked resolved by the SEO work.
5. **DNS and email:** CAA, DNSSEC, IPv6 and SPF/DKIM/DMARC require access to a domain the business controls. The `vercel.app` parent DNS is controlled by Vercel. Configure an owned domain/mail provider before claiming these controls.
6. **Operational evidence:** inbox delivery, backups/restores, hosting ownership, account MFA, image licenses, all-browser/real-device testing, production PageSpeed and actual analytics delivery need the relevant accounts, records or devices. Existing automated tests do not certify those activities.
7. **Search Console/Bing and external profiles:** submit the deployed sitemap and inspect indexing. Verify an actual Google Business Profile. Wikidata/Wikipedia entries require independent eligibility and should not be fabricated or created solely for an audit score.
8. **Policies and analytics:** owner review of the actual data lifecycle, retention, legal wording and any analytics consent flow is still needed. Adding an admin text field is not legal compliance. No fixed retention period or certification was invented.

## Validation

- Frontend suite: 96 passing tests, including bilingual server output, escaping, visible/schema policy consistency, responsive product HTML, sitemap revisions and security contact settings.
- Backend suite: 93 passing tests, including trust-field validation, revision forgery rejection, settings persistence and existing API/security regressions.
- Frontend lint and production/PWA build are checked separately. The browser preview covered the real English returns route, Urdu delivery route and an isolated admin component fixture; no production settings were saved.
- npm audit reported 4 low-severity entries through the build-time deepmerge/Workbox/PWA chain, with 0 moderate/high/critical entries. Its proposed fix is a major downgrade of the PWA plugin; it was not applied automatically.
- This is not a new ContentMas score or a production deployment verification. The production firewall and deployed sitemap need a fresh check after both projects are deployed.

## References

- [Google: AI features and your website](https://developers.google.com/search/docs/appearance/ai-features): helpful text, crawlability and ordinary SEO remain the foundation for AI search visibility.
- [Vercel: Bot Management](https://vercel.com/docs/bot-management): hosting rules and verified-bot handling are separate from application robots.txt.
