# Customer workflow release notes — 4 November 2026

## Release order

1. Deploy the `myshop` API first. The frontend now uses `POST /api/quotes`, authenticated `GET /api/quotes`, `PUT /api/quotes/:id`, and authenticated `GET /api/products/admin/list`.
2. Verify the new `quotes` collection and its unique `requestId` index are created by the existing Mongoose index setup. No existing contacts or quotes are rewritten. Earlier quote messages remain in Contacts.
3. Deploy the frontend. Check Admin → Product quotes, and dashboard links for new quotes, overdue work, low stock and missing product details.
4. In Site Settings → Business, enter confirmed delivery areas, delivery arrangements and collection details. Defaults request confirmation from the team. No payment method fields or promises were added.

## Quote operations

- New requests contain server-validated product/pack snapshots, quantities and customer collection/delivery preferences. Submitted names, prices and statuses cannot override catalog or staff data.
- Customers receive only a reference and status. Reading and editing records require admin authentication. Quote responses are never cached.
- Staff enter agreed unit prices and an explicit delivery/collection charge (including zero). All amounts are required before marking a quote Quoted or Confirmed. Totals retain two-decimal precision.
- Saving requires the record version. A concurrent edit returns 409; refresh and review before retrying.
- An identical retry with the same UUID returns the existing reference. A changed payload with that UUID is rejected. The browser retains a matching request identifier in same-tab session storage for up to 24 hours, including refreshes; the retry record contains no raw customer contact details. See reliability.md.
- Staff can share the saved quote through a WhatsApp link. Opening that link is a user action; the application does not automatically send messages.

## Search and dashboard

Search already supports crop aliases, Urdu names, active ingredients and Roman Urdu. Empty results now include up to four explicit spelling suggestions from a bounded catalog candidate set (300 products). Suggestions respect the current filters and never silently replace a search. Removing filters remains available when there are no useful candidates.

Catalog attention links use authenticated filters. Missing details means a missing description, brand, category, image, pack list or crop list. Low stock includes pack-level stock. Overdue contacts, services and quotes have separate links with counts.

## Measurement

Set the existing public build setting `VITE_GA_MEASUREMENT_ID=G-…` to enable GA4. No credentials or measurement ID were invented. Configure the GA4 stream to disable automatic history page views, site-search capture, form interactions and user-provided data collection; this code sends explicit page views and events.

Custom events: `product_search`, `search_no_results`, `search_suggestion_click`, `quote_submit`, `quote_submit_error`, `whatsapp_click`, `phone_click`, `email_click`.

Custom payloads contain only allowlisted placement, language and bounded counts/flags. They omit search text, names, contact details, locations, quote references and messages. Explicit page views omit URL query strings and fragments; custom tracking skips admin routes. Up to 20 early events can wait in memory for the optional analytics module; nothing is persisted by this queue.

## Visual QA still required

The desktop browser automation runtime failed to initialize (`failed to write kernel assets`). Automated checks cover API behavior, rendered English/Urdu screens, pricing and analytics payloads; they do not establish real-phone layout correctness.

Check on a real iOS and Android phone, in English and Urdu, at 320/375/390 px equivalent widths and in landscape:

- Header, long product names and navigation fit without horizontal overflow.
- More/filter dialogs contain focus, close with Escape/backdrop, restore focus, and block background scrolling.
- Quote bar, WhatsApp action, bottom navigation and safe-area padding do not overlap.
- The virtual keyboard leaves form actions reachable; delivery reveals a required location field.
- Stock changes are rejected when submitting; retrying a failed response creates no duplicate request.
- Staff can price, follow up, refresh after conflicts, and share the saved quote.
- Typo searches such as `whaet`, `گنمد`, and an ingredient misspelling offer useful suggestions.
- GA4 DebugView shows one custom event per action and no customer details or raw search text.
