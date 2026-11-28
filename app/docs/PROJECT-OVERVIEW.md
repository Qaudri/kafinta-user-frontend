# Kafinta — Project Overview

This is the orientation document for the whole project: what the two applications
are, how they fit together, and the conventions you need to know before changing
either of them. It is the companion to `FEATURE-AUDIT.md`, which records how each
feature is implemented on both sides and where they disagree.

## 1. The two applications

| | Backend | Frontend |
|---|---|---|
| Path | `Dev/backend/kafinta` | `Dev/Frontend/kafinta` |
| Stack | Laravel 13.30, PHP 8.3 | Nuxt 4.6.4, Vue 3.5, TypeScript |
| Package manager | Composer | npm |
| Default URL | `http://127.0.0.1:8000` | `http://localhost:3000` |
| Size | 23 controllers · 13 services · 24 models · 20 API resources · 31 migrations · 126 routes | 39 pages · 112 components · 17 composables · 4 stores |
| Tests | **none** (`phpunit.xml` present, `tests/` empty) | 6 unit tests (status mapping only) |
| Style tooling | Laravel Pint | none configured |

Key backend dependencies: `laravel/sanctum` (session auth), `laravel/socialite`
(OAuth), `getbrevo/brevo-php` (email), a Paystack payment service.

Key frontend dependencies: `@nuxtjs/tailwindcss`, `@pinia/nuxt`, `@lucide/vue`
(icons via `UiIcon`), `@splidejs/vue-splide` (carousels), `vue3-toastify`
(toasts), `@nuxt/image`.

## 2. Runtime topology

```
Browser (Nuxt app, :3000)
   │  relative calls: /api/*, /storage/*, /sanctum/*
   ▼
Vite dev proxy (nuxt.config.ts)
   ├── /api      → http://127.0.0.1:8000
   ├── /sanctum  → http://127.0.0.1:8000
   └── /storage  → http://127.0.0.1:8000
   ▼
Laravel (:8000)
   ├── routes/api.php        single route file, all endpoints
   ├── Controllers           thin: validate, delegate, respond
   ├── Services              business logic (products, cart, orders, inventory, email…)
   ├── Resources             API response shapes
   ├── Events + Listeners    notifications, side effects
   └── Queue                 email dispatch, jobs table
```

Two operational facts that are easy to miss:

- **Email is queued by default.** `EmailService::dispatchEmail` queues unless the
  mail is flagged critical or `queue.default` is `sync`, so verification and
  password-reset mail needs a running worker.
- **KYC and product images use the public disk.** Storage URLs are reachable
  directly as `/storage/...` (see `ONB-03` in the audit).

## 3. Authentication and session model

- Cookie-based Sanctum sessions (`auth:sanctum,web`). No bearer tokens are
  issued; there is no token endpoint for the SPA.
- The frontend bootstraps CSRF with `/sanctum/csrf-cookie` and replays
  `X-XSRF-TOKEN` on mutating requests (`FE app/composables/useCustomFetch.ts`).
- The SPA mirrors the user into `localStorage` and re-syncs from
  `GET /api/user/profile` on boot (`FE app/stores/auth.ts`).
- Route protection is **client-only**: `app/middleware/auth.ts` returns
  immediately on the server, so SSR always renders the unauthenticated shell.
- Roles are strings (`customer`, `seller`, `admin`) returned inside the user
  payload; the store derives `isSeller` from them.
- Guests can hold a cart; the frontend keeps it in `localStorage` and re-adds
  items after login. The server also has a cookie-keyed guest cart that the
  frontend does not use (`CRT-04`).

## 4. Response envelope

Every API response uses the same shape:

```json
{ "success": true, "status": "success", "status_code": 200, "message": "…", "data": { } }
```

Errors carry the same keys with `success: false` and a `status_code` that
matches the HTTP status. Validation errors put the field map in `message` for
some endpoints and in `errors` for others — this inconsistency is why the
frontend sometimes reads `err.data.message` and sometimes `err.data.errors`.

## 5. Request lifecycle, end to end

Trace of "seller opens their product list":

1. Nuxt route `/[username]/selling/products` mounts, client middleware checks
   the auth store.
2. `useProductsApi().fetchMyProducts(params)` calls `GET /api/products/my-products`.
3. Vite proxies to Laravel; Sanctum resolves the session cookie.
4. `ProductController@myProducts` validates filters, calls
   `ProductService::searchProducts`, and returns `ProductResource` items plus a
   `pagination` block.
5. The page renders cards from `products` and pagination from
   `pagination.current_page/last_page`.

The pattern is representative: **pages call composables, composables call the
API, controllers delegate to services, resources shape the payload.** Where the
audit finds gaps, it is almost always a mismatch between step 4's resource shape
and step 5's assumptions.

## 6. Core data model

```
User ──1:1── Seller            roles: customer, seller, admin
User ──1:n── Product           status: draft|active|paused|denied|out_of_stock
Product ──n:n── Location       product_locations pivot (room tags)
Product ──n:1── Subcategory ──n:1── Category
Subcategory ──n:n── Attribute  pivot: is_required, is_filterable, display_order
Product ──1:n── Variant        variant-level price/stock (no UI yet)
Product ──1:n── Image
User ──1:1── Cart ──1:n── CartItem (product or variant)
Order ──1:n── OrderItem        item-level status for seller fulfilment
Order ──1:1── Payment          Paystack reference KAF-ORD…
Review ──1:n── Review          replies are self-referencing (parent_review_id)
Notification · NotificationPreference
```

Notes that matter for feature work:

- Products carry a **string status**, not an enum class; the allowed set is
  duplicated in several validators (`PRD-03`).
- Orders have **two status levels**: item status (seller-controlled) and overall
  status (derived). The UI treats it as one (`ORD-08`).
- Variants exist in the schema and API but are absent from `ProductResource`, so
  no product response can express them (`INV-03`).

## 7. Frontend conventions

- **Pages** live in `app/pages`; layout wrappers are `LayoutsDashboard`
  (buyer/seller modes) and `LayoutsMarketplace`.
- **Composables** own API calls (`useProductsApi`, `useCartApi`, `useOrdersApi`,
  `useOnboarding`, `useProductFilters`…). Some pages bypass them.
- **Stores** hold cross-page state: `auth`, `cart`, `filters`, `products`.
  `stores/products` and `useProductsApi` overlap.
- **Design system**: semantic Tailwind tokens (`bg-surface`, `text-content`,
  `border-ui-border`, `rounded-ui`) with light/dark values in
  `app/assets/css/main.css`. Dark mode flips through CSS variables under
  `.dark`; do **not** add `*-dark` token classes.
- **Primitives**: `UiButton`, `UiBadge` (`severity`, not `variant`), `UiIcon`
  (registry in `components/Ui/Icon.vue`), `UiSkeleton`, `UiResponse`,
  `Form/Input`, `Form/Select`, `Form/MultiSelect`, `Modals/*`.
- **Legacy debt**: `components/Ui/Icons/*` is being retired; the `UiButtons*`
  wrappers are gone. See `UI-COMPONENT-STANDARDS.md`.
- **Errors** surface through `useAppToast` plus inline field errors.

## 8. Backend conventions

- One route file (`routes/api.php`) with public catalogue routes, then
  `auth:sanctum,web` groups per concern.
- Controllers validate with `Validator::make`, return `respondWithSuccess` /
  `respondWithError`, and delegate logic to services.
- Side effects go through events → listeners (notifications are created there,
  which is why the notification endpoints have data even though the UI is
  absent).
- File uploads go through `FileService` (public disk) except taxonomy images,
  which bypass it (`CAT-03`).
- Payments: place order → Paystack initialise → redirect → verify/callback →
  webhook as source of truth.

## 9. Running the project

```bash
# backend
cd Dev/backend/kafinta
php artisan serve            # :8000
php artisan queue:work       # required for queued email

# frontend
cd Dev/Frontend/kafinta
npm run dev                  # :3000
npm run build                # production build (the main correctness gate)
npm run test                 # vitest, unit tests
npm run check:ui             # UI guard: tokens, icon names, retired components
npm run verify               # check:ui + test + build
```

Seeded seller accounts exist for manual testing (`backend/database/seeders/ProductSeeder.php`):
`furniture@test.com`, `homedecor@test.com`, `modernliving@test.com`, password
`password123`.

## 10. Documentation map

| Document | Purpose |
|---|---|
| `README.md` | index of this folder |
| `PROJECT-OVERVIEW.md` | this file — how the two apps fit together |
| `FEATURE-AUDIT.md` | per-feature backend vs frontend comparison, 105 findings with evidence |
| `BACKEND-CONTRACT-GAPS.md` | consolidated: what the backend offers unused, what the frontend needs, what is broken |
| `UI-SYSTEM-CHECKLIST.md` | redesign progress tracker |
| `UI-COMPONENT-STANDARDS.md` | component/token contract and API reference |
| `UI-MODEL-WORKFLOW.md` | ownership rules for multi-agent UI work |
| `environment-setup.md` | local environment variables |
| `PRODUCTION-CHECKLIST.md` | deployment and security checklist |

## 11. Cross-cutting risks

These are the themes that recur across features; each is evidenced in
`FEATURE-AUDIT.md`.

1. **Unauthenticated writes** — the catalogue CRUD routes have no middleware
   (`CAT-01`), and the attribute schema can be rewritten by any logged-in user
   (`CAT-02`).
2. **Public exposure of private files** — KYC documents are served from the
   public disk (`ONB-03`); debug routes expose tokens and config (`A-05`).
3. **Fabricated data in the UI** — zeroed earnings (`SD-02`), invented rating
   distribution (`REV-02`), permanently-lit notification dot (`NOTIF-01`), a
   `completed` order state that is never written (`ORD-03`).
4. **Backend built, frontend absent** — inventory (`INV-01`), variants
   (`INV-02`), notifications (`NOTIF-01`), review submission (`REV-03`), bulk
   actions (`PRD-06`), discounts (`PRD-07`).
5. **Contract drift between list and detail** — category as string vs object
   (`MKT-07`), rooms missing from lists (`MKT-01`), `total` missing for sellers
   (`ORD-01`, `SD-03`).
6. **Money paths with client-side assumptions** — cart totals recomputed
   client-side (`CRT-06`), checkout discarding server totals (`PAY-02`), stock
   reserved before payment (`PAY-01`).
