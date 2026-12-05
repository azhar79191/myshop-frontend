# Dynamic website content

Use **Admin → Site Settings → Content & SEO** for:

- Business founding year, introduction, mission, vision, values and footer description in English and Urdu.
- Shared page headings and introductions, page-specific SEO titles/descriptions and social sharing images. `{{businessName}}` inserts the current business name. The homepage heading/introduction remain in Homepage; the About introduction comes from Business story.
- Page photos: select from Media, enter an HTTPS URL, or upload a JPEG/PNG/WebP image up to 5MB when cloud uploads are configured. This includes the existing homepage hero fields. Uploading returns an asset URL; **Save all changes** publishes the selected image.
- Homepage section visibility and order. The hero stays visible and first to preserve the main heading; other sections can be hidden or reordered.
- Map latitude/longitude. An explicitly configured Google Maps embed URL takes precedence. The map title and homepage address use the saved business address.
- Privacy and terms sections in both languages. Plain text and bullet lines are rendered safely; HTML is not executed.

Business figures shown on the homepage, About hero, mission badges and settings preview use the About statistics rather than separate hardcoded numbers. Footer brand links use active CMS brands and link to their filtered product lists.

## Policy revision dates

The prior pages displayed the current date on every visit. The CMS now records each policy's revision date on the server only when that policy's sections change. Earlier content has no fabricated revision date and displays “Revision date not recorded” until an actual text edit is saved. Unrelated settings changes and client-supplied dates cannot advance the revision date.

Existing policy wording is carried into the default editable sections. Contact details are appended from the current business settings. Review both language versions when editing.

## Deployment

Deploy the API before the frontend. New protected routes are:

- `GET /api/site-settings/configuration`: booleans indicating whether server settings are present; never returns credential values or tests external services.
- `POST /api/site-settings/images`: authenticated cloud image upload, returning an HTTPS image URL for the draft.

No database migration is required. Defaults fill missing nested settings, and partial saves preserve existing content. Frontend/backend content defaults are intentionally mirrored because the two repositories deploy independently.

Public Vercel routes now use `api/public-page.js` to fetch current public settings and render metadata and basic page content on request. Public settings are embedded safely for the first client render; visitor cookies and authorization are not forwarded. Normal public HTML has a 30-second CDN cache with up to 60 seconds of stale-while-revalidate. An unavailable settings API returns a non-cacheable 503 with Retry-After rather than publishing invented business details. Verify API availability before releasing the frontend. Product-detail rendering keeps its existing dedicated endpoint.

Configure `VITE_API_BASE_URL` and `VITE_SITE_URL` in frontend hosting. For server-rendered pages, set `API_BASE_URL` (or `VITE_API_BASE_URL`) to the API base ending in `/api`. Safe defaults remain for the existing deployment. The new internal rewrite parameter is `route`, leaving the public product pagination parameter `page` available.

## External services

The configuration panel checks presence only. Uploads require Cloudinary settings; email recovery requires the existing Resend/sender/recovery-site settings; external lead alerts require a webhook; analytics requires the frontend GA4 measurement ID. Set credentials in the hosting provider's environment settings. Existing media URLs and CMS text editing do not require these credentials. No payment settings were introduced.

## Verification limits

Automated tests cover English/Urdu rendered content, shared statistics and brand links, policy escaping and revision dates, input validation, secret-free configuration flags, dynamic metadata, routing and API outages. Real-phone layout testing remains outstanding because the desktop browser automation runtime could not initialize. Recheck the existing mobile QA matrix after deployment, especially long Urdu text, the content editor, image selection and policy sections.
