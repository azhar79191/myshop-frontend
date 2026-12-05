# Website design, image and code audit

Date: 4 November 2026. Scope: `786-spray-center` frontend and Vercel page handlers, plus the `myshop` Express API.

## Outcome

The site now has a smaller shared type and spacing scale, a common header for six public page types, consistent product-image fitting, sharper responsive image candidates, a corrected cached-image loading lifecycle, and clearer source formatting. New catalog images use hosted uploads. API configuration and browser-document effects have been separated into focused modules.

Changes are local. This audit did not deploy either application or change live business records.

## What was checked

- Source inventory: 216 frontend JS/JSX/CSS files, plus frontend API handlers and scripts; 73 backend source files. Manual review concentrated on routing, contexts, API clients, uploads, cache policy, authentication, schema validation and deployment configuration. The inventory is not a claim that every line received a security review.
- Public browser scan: 25 routes at 390 × 844 CSS pixels, device scale factor 2. English and Urdu home, About, catalog, services, brands, media, contact, quote, policies, one real product detail in each language, and login/recovery screens.
- Desktop scan: eight representative routes at 1440 × 1000 CSS pixels, device scale factor 2, with screenshots inspected for home, catalog and About.
- Admin fixture checks: dashboard, product list/create, media list/create, brand list/create, testimonials, FAQ list/create, contacts, quotes, profile and branding settings. Functional scenarios also cover staff creation, follow-up saves, pagination, bookings and phone-only inquiries. Fixtures do not write to production.
- Source-image dimensions were inspected independently from CSS size and browser density correction.
- Dependency audit, frontend lint, source formatting, unit tests and production build.

## Completed design changes

| Area                       | Before                                                              | Update                                                                                                         |
| -------------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Public page headers        | Repeated markup, inconsistent padding and headings up to 60–96px    | `PageHeader.jsx` shares breadcrumbs, CMS text, optional imagery and content slots; desktop heading cap is 44px |
| Home heading               | 63.36px at the inspected desktop size                               | 54.72px; mobile heading also reduced                                                                           |
| Catalog/About headings     | 60px at the inspected desktop size                                  | 43.2px at the same size                                                                                        |
| Section spacing            | Several competing large spacing scales                              | Common `--section-space` and controls in `design.css`                                                          |
| Home image                 | 550px high at inspected desktop width                               | 420px with a simpler frame; 300px on mobile                                                                    |
| Admin workspace            | 288px sidebar, oversized headings and wrapping mobile header action | 256px sidebar, compact heading scale, mobile icon action with an accessible name                               |
| Product cards and previews | Competing `object-cover` and `object-contain` rules                 | Explicit `fit="contain"`, a consistent 220px image frame and uncropped admin previews                          |
| Product detail             | Oversized image stage and a multiply blend that altered colors      | Smaller stage, sharper candidates and original image colors                                                    |

Logo transparency and the independent dynamic favicon remain supported. Photographs may crop to their frame; product artwork and logos preserve their complete image.

## Image findings and fixes

### Fixed

1. **Cached images could become invisible.** `LazyImage` reset its loaded flag in an effect. A cached image could load before that effect and then be hidden again. Loading/error status now follows the source URL, with no reset effect.
2. **Conflicting crop rules cut off product artwork.** Product cards now explicitly select `contain`; image fitting is no longer determined by competing Tailwind utilities.
3. **Larger renditions could start from an already reduced thumbnail.** The image helper removes only its own previous resize segment before generating another size. Intentional crop transforms and protected/signed sources are preserved.
4. **Responsive candidates stopped too early for larger/high-density views.** More candidates are available for cards, product detail and logos. The hero uses the same candidates in its preload and image element.
5. **An already optimized base URL could lose its srcset.** Candidate generation now checks actual candidates instead of comparing only the fallback URL.
6. **New catalog images could be saved as base64 JSON.** Product and brand services now upload selected image data through the authenticated image endpoint and save its HTTPS URL. Metadata-only edits do not upload again.
7. **Future uploads were reduced too early.** Product and general branding upload policies now retain up to 2400 × 2400 pixels using a limit resize, preserving aspect ratio without upscaling. Small delivery sizes are chosen separately.
8. **Missing/broken card images had no deliberate fallback.** They now show a neutral accessible placeholder.

### Needs original files

Three inspected product assets are only **194 × 259 pixels**. Code cannot recover label detail that is absent from those originals.

| Asset suffix               | Product associated with it in the public API snapshot |
| -------------------------- | ----------------------------------------------------- |
| `qppjryhgllkkuu26n0ep.jpg` | ایمامیکٹن بینزویٹ                                     |
| `eecqsaib2tgsgan5b4bd.jpg` | سیگا پیسٹ کلیئر                                       |
| `ayqfuljgn53xwofinjwq.jpg` | Urea                                                  |

Replace those with the actual product originals using the admin panel. Use at least 1200 pixels on the longest edge; 1600–2400 is preferable for detailed product views. Preserve accurate product labels and use transparent PNG artwork where transparency is intended. Do not enlarge a thumbnail and treat that as an HD replacement.

The image-source report also contains larger existing assets, including an image over 6000px wide. Automatically requesting the largest original everywhere would waste bandwidth. The updated delivery helper chooses a suitable rendition.

Some lazy images had not completed by a snapshot; a separately checked flagged Unsplash URL returned HTTP 200. An unfinished snapshot is not evidence that the source is permanently broken.

## Completed code and architecture changes

| Files/area                                                         | Change and reason                                                                                                                         |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `src/components/layout/PageHeader.jsx` and six page header callers | Shared structure replaces duplicated background, breadcrumb, title and transition markup                                                  |
| `src/styles/design.css`                                            | Named scale and layout rules make future sizing changes deliberate                                                                        |
| `src/api/config.js`, Axios and endpoint definitions                | One API base; development endpoint helpers no longer fall back to production while Axios uses the local proxy                             |
| `src/hooks/useSiteDocument.js`                                     | Theme, favicon, manifest and browser-color effects separated from catalog loading and mutation state                                      |
| `src/services/catalogImageService.js`                              | One image-upload preparation path for product and brand metadata                                                                          |
| `src/utils/responsiveImages.js`, `LogoImage`, `LazyImage`          | Image delivery, fitting and load state have explicit responsibilities                                                                     |
| Frontend/backend source, tests and scripts                         | Consistent Prettier configuration and `format` / `format:check` commands; dense JSX and CSS expanded for reading                          |
| Browser test scripts                                               | Correct localized routes, current quote API, current filter/language selectors, waits for async requests and fully rendered admin screens |
| Dependencies and lockfiles                                         | Compatible security patches applied and regression checked                                                                                |

The broad diff includes formatting changes. The table above identifies the functional refactors. Existing business records, chemical descriptions and uploaded files were not rewritten.

## Remaining findings, ordered by priority

### High priority: dependency migrations

| npm audit package findings | Before                             | After compatible patches       |
| -------------------------- | ---------------------------------- | ------------------------------ |
| Frontend                   | 39: 12 high, 23 moderate, 4 low    | 23: 1 high, 20 moderate, 2 low |
| Backend                    | 10: 1 critical, 5 high, 4 moderate | 5: 2 high, 3 moderate          |

These are npm package-path findings, not counts of independent exploitable defects. A parent and its dependency may represent the same advisory.

- **Backend:** the old Cloudinary SDK and `multer-storage-cloudinary` remain flagged. Plan a tested upgrade to the current Cloudinary SDK and a compatible storage adapter. The two high entries share a dependency relationship.
- **Frontend:** Vite 5 remains the high development-tool finding. Vite/toolchain migration must be tested with React, PWA generation and the Vercel handlers. Do not expose the development server as a production service.
- **Frontend runtime:** React Router still has moderate advisories requiring a major-version migration. Test localized navigation, redirects, search/filter URLs and history behavior as part of that migration.
- Remaining moderate findings include legacy build/lint glob dependencies and backend `qs`/nodemon dependency paths.

The original critical `proxy-addr` finding is no longer reported after the compatible patches. No remaining critical finding is reported in the final npm snapshots. This does not establish that the applications have no security vulnerabilities.

### Medium priority: maintainability and scaling

1. **Large settings and product-detail modules remain.** After readable formatting, `SiteSettings.jsx` is around 1200 lines and product detail around 940. Extract settings panels and product gallery/review/pack sections incrementally, preserving draft state and URL behavior.
2. **Global CSS still overlaps.** `globals.css`, `alignment.css`, `refinements.css` and page styles share responsibilities. The new scale stabilizes sizing, but migrate old rules into component styles gradually and remove superseded selectors with visual regression checks.
3. **The shared provider still preloads unrelated content.** Move gallery, FAQs and testimonials toward page-level fetching or query caching. Keep branding available immediately and avoid blocking useful page content on unrelated requests.
4. **27 JS/JSX files are outside the client/server import graphs.** These include the unused public FAQ page, older UI components, duplicate schemas and legacy cache helpers. Server-rendering modules were excluded from this candidate list. Confirm product requirements and test references before removing candidates.
5. **Frontend and backend business rules are duplicated.** Settings defaults, statistics normalization and presentation conventions need a shared contract or parity tests. Do not create a shared package until independent deployment/versioning is planned.
6. **Gallery retrieval is unbounded.** The media controller retrieves all matching records. Add pagination and adapt public/admin consumers before the collection becomes large.
7. **Upload retirement is incomplete for unattached draft images.** An image upload can succeed before a later metadata save fails or the draft is discarded. Add referenced-asset cleanup or staging/retention rules; do not blindly delete shared media.
8. **Keep deployment/storage configuration explicit.** The API has local/cloud media policies and notification workers. Verify durable storage when choosing local production media, shared rate limiting for multiple instances, and notification-provider configuration during release.

### Content review

Some live catalog descriptions contain raw LaTeX-style markup and mixed language content. Review the English base fields, Urdu translations, product/photo associations and chemical-label text in the CMS. This audit did not guess product facts or rewrite treatment advice.

## Verification and boundaries

- Frontend suite: **75 passing tests**; backend suite: **72 passing tests**.
- Frontend lint and production build passed during the audit; final checks are recorded in the local audit logs.
- Public scan: **25 routes**, no unnamed buttons, captured DevTools issues, runtime exceptions or horizontal overflow.
- Desktop public scan: **8 routes**, no captured button-name/runtime/overflow failures.
- Functional browser scenarios cover pack availability, basket persistence, quote submission/WhatsApp handoff, Urdu filters, bookings, phone contacts, dashboard, follow-ups, pagination and staff management. Admin layout checks use fixtures, not a live admin account.
- Added regression coverage for original-source resizing, high-density srcsets, explicit image fitting, shared CMS headers, API-base consistency and hosted catalog-image preparation.
- Screenshots and raw reports live under ignored `test-artifacts/`; they are review evidence, not published website content.
- This is not a live penetration test, a complete visual test of every admin mutation/state, or a fresh Lighthouse audit of every route. Recheck performance against the deployed build after release.

## Evidence and reference behavior

- `test-artifacts/source-inventory.json`: import-graph candidates and file inventory.
- `test-artifacts/image-source-audit.json`: measured source dimensions.
- `test-artifacts/design-before-*.json`, `design-after-*.json`: route, typography and image evidence.
- `test-artifacts/security-frontend-before.json`, `security-frontend-after.json`, and corresponding backend reports: npm audit snapshots.
- [Cloudinary incoming transformations](https://cloudinary.com/documentation/eager_and_incoming_transformations): resizing at upload changes the stored original.
- [Cloudinary limit resize](https://cloudinary.com/documentation/image_resize_modes): limit resizing retains proportions without enlarging a small source.
- [Prettier installation](https://prettier.io/docs/install): project-local formatting configuration makes checks repeatable.
