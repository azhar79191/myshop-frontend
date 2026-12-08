# Architecture guide

The system contains two applications: a React/Vite frontend with Vercel page handlers, and an Express/MongoDB backend. Cloudinary delivers uploaded image assets; the backend also supports configured media storage and notification delivery.

## Request paths

```mermaid
flowchart TD
  Browser --> Router[React Router: public and admin routes]
  Router --> Pages[Pages and shared layout components]
  Pages --> Hooks[Domain hooks and contexts]
  Hooks --> Services[API and catalog image services]
  Services --> Axios[Axios: shared API base, auth and memory cache]
  Axios --> Routes[Express routes]
  Routes --> Middleware[Authentication, limits, validation and uploads]
  Middleware --> Controllers[Controllers and domain utilities]
  Controllers --> Mongo[(MongoDB / Mongoose)]
  Middleware --> Cloudinary[Cloudinary / configured media storage]
  Browser --> SEO[Vercel public-page and product-page handlers]
  SEO --> Routes
  SEO --> HTML[Escaped HTML, metadata and bootstrap JSON]
  HTML --> Router
```

## Frontend ownership

| Location                               | Responsibility                                                                                        |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `src/routes/AppRoutes.jsx`             | Public `/en` and `/ur` routes, legacy redirects and protected admin routes                            |
| `src/layouts/`                         | Public and admin shells; navigation and persistent workspace structure                                |
| `src/components/layout/PageHeader.jsx` | Shared public inner-page header; callers keep business-specific details                               |
| `src/pages/`                           | Page composition and local interaction state                                                          |
| `src/hooks/`                           | Domain queries, page content, document effects and browser behavior                                   |
| `src/contexts/DataContext.jsx`         | Shared content/settings state and mutation refresh actions; split contexts reduce unrelated consumers |
| `src/hooks/useSiteDocument.js`         | Theme, favicon and browser-color effects                                                               |
| `src/api/config.js`                    | Single API base for development, production and explicit overrides                                    |
| `src/api/axios.js`                     | Authentication headers, error normalization and bounded public memory cache                           |
| `src/services/catalogImageService.js`  | Converts a selected image into a hosted URL before metadata persistence                               |
| `src/utils/`                           | Pure transformations, URL/state normalization and validation helpers                                  |
| `src/i18n/`                            | Language state and translation dictionaries                                                           |
| `src/styles/design.css`                | Shared sizing and visual scale; page styles own their local layout                                    |
| `api/`                                 | Server-rendered public metadata/content and sitemap handlers                                          |

Public content and catalog availability can be read without credentials. The browser stores an admin token for authenticated API calls; the backend remains the authority for authentication, account status and superadmin permissions. A hidden admin link is not an authorization control.

## Backend ownership

| Location           | Responsibility                                                                                       |
| ------------------ | ---------------------------------------------------------------------------------------------------- |
| `src/app.js`       | HTTP middleware order, cache policy, rate limits, route mounting and error handlers                  |
| `src/server.js`    | Environment validation, database/index readiness, notification-worker lifecycle and HTTP startup     |
| `src/routes/`      | Resource endpoints and authentication/upload middleware composition                                  |
| `src/controllers/` | Request orchestration and response handling                                                          |
| `src/models/`      | Persisted shape, constraints and indexes                                                             |
| `src/utils/`       | Query construction, quote rules, backups, notifications, asset retirement and shared transformations |
| `src/middleware/`  | Auth, cache policy, limits, upload handling and error boundaries                                     |
| `src/config/`      | Environment, image storage and effective media configuration                                         |

Keep business rules in domain helpers and model validation. Controllers should orchestrate those rules; routes should express access and middleware ordering. External delivery and cleanup need explicit failure handling after successful database writes.

## Image flow

1. An admin selects an image and previews it locally.
2. New catalog images use the authenticated image endpoint. A successful response supplies an HTTPS source URL.
3. The catalog service saves that URL with product/brand metadata. Metadata-only edits leave the image alone.
4. Future product/general image uploads retain up to 2400 pixels on either axis, without upscaling. Profile photos have a separate policy.
5. `responsiveImage` builds delivery candidates from the source, preserving intentional crops and avoiding repeated resizing of its own thumbnails.
6. Product artwork uses `contain`, photographs may use `cover`, and logos preserve transparency.
7. `LazyImage` ties load/error state to the source URL so cached images cannot be hidden by a reset effect.

Image upload and metadata save are separate operations. Staged/unreferenced asset cleanup remains follow-up work. Existing small or embedded base64 images are not silently migrated.

## Settings and browser identity

The backend merges saved settings with defaults and enforces revisions to prevent overwriting a newer draft. The logo, browser favicon and theme have separate roles. Settings saves update shared state; document effects apply the favicon and browser color. Vercel-rendered pages include their saved favicon in initial HTML where settings are available.

The PWA has been retired. `index.html` loads `public/legacy-service-worker-cleanup.js` early for a one-time migration that unregisters the site's root worker and removes only its known Workbox/PWA caches, including exact Workbox cache names for this worker's root scope. `public/sw.js` is a no-cache retirement worker for existing installations: it takes over, notifies clients to reload, cleans those caches and unregisters itself. Keep both paths available in the Vercel deployment so returning installations can migrate; normal app code does not register a worker.

## Changes worth isolating next

- Split `SiteSettings` into panel components while retaining one draft/save coordinator.
- Split product detail into gallery, pack selection, inquiry and review sections.
- Consolidate overlapping CSS as each component moves to shared design tokens.
- Replace shared unconditional preloading with page-owned resource loading and cancellation.
- Add a versioned shared contract/parity tests for frontend/backend settings and business rules.
- Retire import-graph candidates only after confirming requirements and test use.
- Plan dependency migrations independently: Cloudinary/storage adapter, Vite and React Router.

## Development checks

Both repositories provide `npm run format` and `npm run format:check`. Frontend source uses single quotes, no semicolons and a 100-column target; backend source retains semicolons. Run frontend lint, both unit suites and the production build before release. Browser fixture scripts verify flows without sending customer data or mutations to production.
