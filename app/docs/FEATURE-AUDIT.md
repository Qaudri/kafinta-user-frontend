# Kafinta — Feature Audit

This document compares how each feature is implemented in the Laravel backend
(`Dev/backend/kafinta`) and the Nuxt frontend (`Dev/Frontend/kafinta`), records
where they disagree, and lists what is missing on either side.

It is written slice by slice. A slice is only complete when both surfaces have
been read end to end and the findings have evidence.

> **Urgent — resolve before release**
>
> - `CAT-01` — catalogue write endpoints are unauthenticated (anonymous create,
>   update, delete of categories, locations, subcategories, attributes).
> - `CAT-02` — any authenticated user can rewrite a subcategory's attribute schema.
> - `ONB-03` — KYC identity documents are stored on the public disk.
> - `A-05` — development/debug routes are publicly routable and expose
>   verification tokens and OAuth configuration state.
>
> These are code-read findings; no destructive request was sent to the running
> API. Evidence is in the corresponding slice sections.

## How to read this document

**Evidence convention**

- `BE <path>:<line>` — backend file, relative to `backend/kafinta/`
- `FE <path>:<line>` — frontend file, relative to `Frontend/kafinta/`
- Backend line numbers describe `master` at commit `4fd76ae`, the state that was
  audited. Later branches move them; check the audited revision with
  `git show master:<path>` before treating a line as current.

**Finding classes**

| Class | Meaning |
|---|---|
| `MISSING` | The backend supports it; the frontend has no way to use it |
| `UNUSED` | Implemented on both sides, but the frontend never calls it |
| `WRONG` | The frontend uses the endpoint but handles the behaviour incorrectly |
| `DRIFT` | The two sides disagree about a contract, field, or default |
| `DEAD` | The frontend calls something the backend does not serve |
| `RISK` | Security, validation, or exposure problem |
| `BACKEND-DEFECT` | A backend bug or gap that affects the frontend contract |

**Severity** is about user impact: `high` breaks or blocks a real flow,
`medium` degrades a flow or loses data, `low` is cosmetic or hygiene.

**Status** — every slice ends with `Open questions` for anything that needs a
runtime check rather than a code read. Claims are limited to what the code
shows; nothing is marked verified against a live session unless stated.

## Slice index

| # | Slice | Status |
|---|---|---|
| 1 | Auth, sessions, verification, 2FA, OAuth | **done** |
| 2 | Seller onboarding | **done** |
| 3 | Catalogue and taxonomy | **done** |
| 4 | Seller product lifecycle | **done** |
| 5 | Inventory and variants | **done** |
| 6 | Marketplace browse and product detail | **done** |
| 7 | Cart | **done** |
| 8 | Checkout and payments | **done** |
| 9 | Orders | **done** |
| 10 | Reviews | **done** |
| 11 | Notifications and email | **done** |
| 12 | Seller dashboard, stats and earnings | **done** |
| 13 | Buyer dashboard and remaining pages | **done** |

---

## 1. Auth, sessions, verification, 2FA, OAuth

### 1.1 Backend surface

| Method | Path | Middleware | Handler |
|---|---|---|---|
| POST | `/api/user/login` | `throttle:6,1` | `UserController@login` |
| POST | `/api/user/signup` | `throttle:6,1` | `UserController@register` |
| POST | `/api/user/logout` | `auth:sanctum,web` | `UserController@logout` |
| GET/PUT | `/api/user/profile` | `auth:sanctum,web` | `getProfile` / `updateProfile` |
| POST | `/api/user/profile/upload-picture` | `auth:sanctum,web` | `uploadProfilePicture` |
| GET | `/api/user/roles` | `auth:sanctum,web` | `getRoles` |
| GET | `/api/user/email-verification-status` | `auth:sanctum,web` | `checkEmailVerification` |
| POST | `/api/user/resend-verification-email` | `auth:sanctum,web` | `resendVerificationEmail` |
| PATCH | `/api/user/update-email` | `auth`, `throttle:3,60` | `updateEmail` |
| POST | `/api/verify-email/token`, `/api/verify-email/code` | public | `verifyEmailToken`, `verifyEmailCode` |
| GET | `/api/verify-email/{token}` | public | `verifyEmailToken` |
| POST | `/api/forgot-password` | `throttle:6,1` | `forgotPassword` |
| POST | `/api/reset-password/token`, `/reset-password/code` | `throttle:6,1` | `resetPasswordWithToken/Code` |
| POST | `/api/verify-reset-token`, `/verify-reset-code` | `throttle:6,1` | `verifyResetToken/Code` |
| POST | `/api/2fa/enable`, `/2fa/disable`, `/2fa/verify`, `/2fa/recovery-codes` | `auth:sanctum,web` | `UserController` |
| GET | `/api/auth/providers` | `throttle:10,1` | `SocialAuthController@getSupportedProviders` |
| GET | `/api/auth/{provider}/redirect`, `/{provider}/callback` | `throttle:10,1` | `redirectToProvider`, `handleProviderCallback` |
| POST | `/api/auth/oauth/token` | `throttle:10,1` | `authenticateWithToken` |
| POST | `/api/auth/unlink-provider` | `auth:sanctum,web` | `unlinkProvider` |

Session model: cookie-based Sanctum (`auth:sanctum,web`), no bearer tokens issued.
The frontend obtains `XSRF-TOKEN` via `/sanctum/csrf-cookie` and replays
`X-XSRF-TOKEN` on mutating requests (`FE app/composables/useCustomFetch.ts:18`,
`:113-138`).

Two flows are implemented twice, once for a link and once for a code:

- email verification: token (link) and 6-digit code
- password reset: token (link) and 6-digit code

### 1.2 Backend behaviour that matters to the frontend

**Signup** (`BE app/Http/Controllers/UserController.php:33-81`)

- Validates `email`, `username`, `password` (min 8), optional `phone_number`
  (`:209-214`).
- Creates the user, attaches the `customer` role, generates a verification token,
  and sends the verification email inside one transaction.
- Regenerates the session and logs the user in with remember-me **always**
  (`:68-70`), before the email is verified.
- Returns `user`, `email_verification_required: true`, and
  `verification_email_sent` (`:71-75`). A failed email send does **not** fail the
  request; the flag is the only signal.

**Login** (`BE app/Http/Controllers/UserController.php:83-139`)

- Rate limited twice: five attempts per email+IP in 60s (`:91-98`) plus the route
  throttle.
- On invalid credentials returns `401` with a generic message (`:103-106`).
- If `two_factor_enabled`, generates and emails a code and returns `200` with
  `requires_2fa: true`, `user_id`, `expires_at` and **no** `user` object
  (`:110-124`).
- Otherwise sets session lifetime to 30 days when `remember_me` is true, else one
  day (`:127-131`), and returns the user resource.

**Profile** — `UserAccountResource` exposes `id`, `username`, `email`,
`phone_number`, `profile_picture`, `email_verified_at`, and `roles` as slugs
(`BE app/Http/Resources/UserAccountResource.php:17-25`). `GET /api/user/roles`
returns the same role list separately (`:303-320`).

### 1.3 Frontend surface

- Pages: `login`, `signup`, `forgot`, `verify-email/code`, `verify-email/token`,
  `oauth/callback` under `FE app/pages/auth/`.
- Guard: `FE app/middleware/auth.ts` — client-only (`:11`), reads requirements
  from `definePageMeta` (`:22-31`), redirects unauthenticated users to
  `/auth/login` (`:131-143`), enforces username match (`:157-166`) and seller
  role (`:169-176`).
- Store: `FE app/stores/auth.ts` — persists `kafinta_user`, `kafinta_roles`,
  `kafinta_verified` in localStorage (`:45-49`), then syncs with
  `GET /api/user/profile` on initialize (`:158-209`).
- Composables: `useAuth`, `useAuthApi`, `useOAuth`, `useEmailVerification`,
  `useCustomFetch`.
- Settings page: **theme only** (`FE app/pages/[username]/settings.vue:11-19`).

### 1.4 Findings

| ID | Class | Sev | Finding | Evidence |
|---|---|---|---|---|
| A-01 | `MISSING` | high | **Two-factor authentication does not exist in the frontend.** No page, component, composable or route references `2fa`, `requires_2fa` or `two_factor`. Worse, a 2FA-enabled user is actively misrouted: the login response has no `user`, so `handleAuthSuccess` silently skips, and the page then sends the user to email verification because `isVerified` is false. There is no screen where the emailed code can be entered, so that account cannot log in at all. | BE `app/Http/Controllers/UserController.php:110-124`; FE `app/pages/auth/login.vue:112-142`; FE `app/composables/useAuthApi.ts:17-20` |
| A-02 | `MISSING` | medium | **Account settings are theme-only.** No profile edit, no avatar upload, no email change, no password change, no 2FA management, despite all of those endpoints existing. `updateProfile`, `uploadProfilePicture`, `updateEmail` and the four 2FA routes have no frontend caller. | FE `app/pages/[username]/settings.vue:11-19`; BE `app/Http/Controllers/UserController.php:141,232,468,693,781-887` |
| A-03 | `UNUSED` | low | `GET /api/user/roles` is never called; the store derives roles from `user.roles` in the profile payload. | BE `routes/api.php:190`; FE `app/stores/auth.ts:103-108` |
| A-04 | `UNUSED` | low | `POST /api/verify-reset-token` is never called; the reset page only verifies codes. The link-based reset flow still works through `reset-password/token`. | BE `routes/api.php:52`; FE `app/pages/auth/forgot.vue:166,217-218` |
| A-05 | `RISK` | high | **Development endpoints are publicly routable.** `GET /api/verification-tokens` lists verification tokens (and `DELETE` variants destroy them), and `/api/auth/test-socialite` + `/api/auth/test-google-config` report configuration state. If this route file ships to production, tokens and config presence leak. | BE `routes/api.php:59-98` and `:135-140` |
| A-06 | `BACKEND-DEFECT` | medium | **Signup does not validate email format.** The rule is `required\|unique:users` with no `email` rule, so `"not-an-email"` creates an account and a verification mail attempt. | BE `app/Http/Controllers/UserController.php:209-214` |
| A-07 | `DRIFT` | medium | **A failed verification email is invisible.** The backend returns `verification_email_sent`, but signup ignores it and always navigates to the code page, so a user with no email sees "enter your code" with no way forward. | BE `app/Http/Controllers/UserController.php:62-75`; FE `app/pages/auth/signup.vue:104-128` |
| A-08 | `DRIFT` | low | Login defaults `remember_me` to `true` in the UI, which silently turns every session into a 30-day session (`UserController.php:127`). The checkbox is shown but pre-checked, so the choice is made for the user. | FE `app/pages/auth/login.vue:77`; BE `app/Http/Controllers/UserController.php:127-131` |
| A-09 | `RISK` | low | Signup logs the user in with remember-me **before** email verification. Route guards compensate, but a session exists for an unverified account by design. | BE `app/Http/Controllers/UserController.php:68-70` |
| A-10 | `DRIFT` | low | The auth store's `User` type omits `phone_number` and `profile_picture` even though the API returns them, and the profile page renders hardcoded "Nigerian" / "Mar 2023" instead of real values. | BE `app/Http/Resources/UserAccountResource.php:21-22`; FE `app/stores/auth.ts:7-14`; FE `app/pages/[username]/profile.vue:17-30` |
| A-11 | `DRIFT` | low | Auth state is client-only because the guard returns early on the server (`:11`), so SSR always renders unauthenticated chrome and the first paint can differ from the hydrated page (seen while auditing the seller pages). | FE `app/middleware/auth.ts:11`; FE `app/stores/auth.ts:158-209` |

### 1.5 Open questions

- Which OAuth flow is live: the redirect/callback pair or `POST /auth/oauth/token`?
  Both are wired in the frontend (`useAuthApi.ts:110-132`) and `oauth/callback`
  exists as a page, so this needs a real login attempt to confirm.
- Are `verification-tokens` routes meant to be environment-gated? They are
  unguarded in `routes/api.php`; the comment says "Development Only".
- `PATCH /user/update-email` is throttled to three attempts per hour. Confirm that
  is intentional for users who mistype an address.

---

## 2. Seller onboarding

### 2.1 Backend surface

| Method | Path | Handler |
|---|---|---|
| POST | `/api/seller/verify-phone` | `SellerController@verifyPhone` |
| POST | `/api/seller/update-profile` | `updateProfile` |
| POST | `/api/seller/verify-kyc` | `verifyKYC` |
| POST | `/api/seller/accept-agreement` | `acceptAgreement` |
| POST | `/api/seller/update-payment-info` | `updatePaymentInfo` |
| POST | `/api/seller/update-social-media` | `updateSocialMedia` |
| POST | `/api/seller/complete-onboarding` | `completeOnboarding` |
| GET | `/api/seller/progress` | `getProgress` |
| GET | `/api/sellers/{seller}` | `show` (owner or admin) |
| GET | `/api/sellers/{seller}/document` | `downloadDocument` (owner or admin) |

All step routes sit behind `auth:sanctum` (`BE routes/api.php:294-303`).

### 2.2 Backend behaviour that matters to the frontend

- Every step calls `getOrCreateSeller()`, which lazily creates an empty `Seller`
  row (blank business name/address/phone) on first touch
  (`BE app/Http/Controllers/SellerController.php:631-646`).
- **Phone**: validates a 6-character code against the literal string `"123456"`
  (`:58-62`). No code is generated, stored, or sent, and there is no
  send-code endpoint. Success sets `phone_verified_at` and copies the number onto
  the user (`:64-74`).
- **Profile**: requires `business_name`, `business_address`, and
  `business_category` (free-text, max 255), optional description and website;
  sets `profile_completed_at` (`:96-139`).
- **KYC**: requires `id_type` plus 1–2 documents (`jpeg/png/jpg/pdf`, max 2 MB
  each). Uploads go through `FileService::uploadFile`, which stores on the
  **public** disk (`BE app/Services/FileService.php:43`). Only the first document
  is persisted (`:241-247`); sets `kyc_verified_at` immediately, with no review
  step. The whole request payload is logged, including `id_number` (`:150-160`).
- **Agreement**: requires `agreement_accepted` truthy and `agreement_version`;
  records accepted/complete timestamps and the request IP (`:273-299`).
- **Payment info**: `bank_transfer` or `paypal`, with `required_if` bank fields;
  sets `payment_info_completed_at` (`:318-356`).
- **Social**: six optional fields; sets `social_media_completed_at` (`:727-761`).
- **Complete**: requires verified email, verified phone, completed profile with a
  business category, and accepted agreement; sets `onboarding_completed_at`,
  `is_verified`, and attaches the `seller` role. Returns `seller`, `is_seller`,
  and `pending_optional_steps` (`:373-426`).
- **Progress**: returns four required and three optional steps with `benefit` and
  `estimated_time`, `can_complete`, `missing_required_steps` (display labels),
  `completed_steps` (slugs), and `completion_summary`
  (`:442-556`).

### 2.3 Frontend surface

Seven step pages under `FE app/pages/[username]/selling/onboarding/`: `index`,
`profile`, `phone`, `kyc`, `payment`, `social`, `agreement`, plus `email` (resend
only). Each step POSTs its endpoint, then calls `navigation.continueOnboarding()`.
Shared state lives in `FE app/composables/useOnboarding.ts`; progress is also
fetched directly by five of the pages.

### 2.4 Findings

| ID | Class | Sev | Finding | Evidence |
|---|---|---|---|---|
| ONB-01 | `BACKEND-DEFECT` | high | **Phone verification is a hardcoded bypass.** The only accepted code is `"123456"`; nothing is generated, stored, or sent, and no send-code endpoint exists. Any authenticated user can verify any phone number instantly, and the UI tells them a code was sent. | BE `app/Http/Controllers/SellerController.php:58-62`; BE `routes/api.php:294-303`; FE `app/pages/[username]/selling/onboarding/phone.vue:170-176` |
| ONB-02 | `WRONG` | high | **"Resend code" is simulated.** It waits one second, starts a 60-second cooldown, and shows "Verification code resent" without any request. | FE `app/pages/[username]/selling/onboarding/phone.vue:202-221` |
| ONB-03 | `RISK` | high | **KYC documents are stored on the public disk** and referenced by a `/storage/...` URL, so an identity document is fetchable by anyone holding the URL. The owner-or-admin check on `downloadDocument` does not protect the underlying file. | BE `app/Services/FileService.php:43,61`; BE `app/Http/Controllers/SellerController.php:228-231,614-618` |
| ONB-04 | `RISK` | medium | **KYC is self-approving.** `kyc_verified_at` is set at upload time with no review state, so "verified" means "the user uploaded something". | BE `app/Http/Controllers/SellerController.php:249-251` |
| ONB-05 | `RISK` | medium | The KYC request is logged in full, including `id_number` and file metadata. | BE `app/Http/Controllers/SellerController.php:150-160` |
| ONB-06 | `BACKEND-DEFECT` | low | KYC accepts up to two documents but persists only the first; the second is uploaded and then discarded, leaving an orphaned file. | BE `app/Http/Controllers/SellerController.php:202,218-247` |
| ONB-07 | `UNUSED` | low | `GET /api/sellers/{seller}` and `GET /api/sellers/{seller}/document` have no frontend caller. Their authorization is correct (owner or admin), unlike the storage exposure above. | BE `routes/api.php:252-253`; BE `app/Http/Controllers/SellerController.php:561-623`; no FE caller (only `/api/sellers/seller/orders`) |
| ONB-08 | `DRIFT` | low | `complete-onboarding` returns `seller`, `is_seller`, `pending_optional_steps`; the page reads `data.user` and `data.roles` (absent) and then refetches `/user/profile`, so it works by accident and ignores both flags. | BE `app/Http/Controllers/SellerController.php:422-426`; FE `app/pages/[username]/selling/onboarding/index.vue:288-311` |
| ONB-09 | `WRONG` | medium | `useOnboarding.fetchProgress` fabricates progress on any failure: the fallback marks every step incomplete. A backend outage therefore looks like "you have done nothing yet" instead of an error. | FE `app/composables/useOnboarding.ts:176-190` |
| ONB-10 | `DRIFT` | low | The frontend declares `next_recommended_step` and reads `progress_summary`; the API returns neither (only `completion_summary`), so those branches are dead. | FE `app/composables/useOnboarding.ts:20,105,139-141`; BE `app/Http/Controllers/SellerController.php:533-548` |
| ONB-11 | `DRIFT` | low | `missing_required_steps` returns human labels ("Email verification") while `required_steps[].id` and `completed_steps` use slugs; the UI mixes both representations. | BE `app/Http/Controllers/SellerController.php:516-522` vs `:450-483` |
| ONB-12 | `DRIFT` | low | The agreement version is hardcoded `'1.0'` in the client and accepted verbatim by the server, so there is no canonical agreement version to gate on. | FE `app/pages/[username]/selling/onboarding/agreement.vue:198`; BE `app/Http/Controllers/SellerController.php:276-291` |
| ONB-13 | `RISK` | low | Phone numbers are validated as `required\|string` with no format check, and the same unvalidated value is copied onto the user record. | BE `app/Http/Controllers/SellerController.php:46-49,69-74` |
| ONB-14 | `BACKEND-DEFECT` | low | `business_category` is free text with no link to the category catalogue, so seller-facing reporting and matching cannot be trusted. | BE `app/Http/Controllers/SellerController.php:103,120` |

### 2.5 Open questions

- Is an SMS provider planned? Nothing in the codebase sends a phone code, and the
  UI claims otherwise.
- Should KYC gate anything? Today it is optional and self-approved, so it cannot
  be used as a trust signal.
- Should `business_category` become a category id? It currently duplicates a
  concept the catalogue already models.

---

## 3. Catalogue and taxonomy

### 3.1 Backend surface

`Route::apiResources` registers full CRUD for categories, locations,
subcategories, attributes, and attribute values, with **no middleware**
(`BE routes/api.php:145-151`). Additional routes:

| Method | Path | Notes |
|---|---|---|
| GET | `/api/categories`, `/locations`, `/subcategories` | list |
| GET | `/api/categories/{id}`, `.../slug/{slug}` | detail |
| POST/PUT/DELETE | `/api/categories`, `/{id}` | **unauthenticated** |
| POST/PUT/DELETE | `/api/locations`, `/{id}` | **unauthenticated** |
| POST/PUT/DELETE | `/api/subcategories`, `/{id}` | **unauthenticated** |
| POST/PUT/DELETE | `/api/attributes`, `/{id}` | **unauthenticated** |
| POST/PUT/DELETE | `/api/attributes/{attribute}/values` | **unauthenticated** |
| GET | `/api/subcategories/filter` | legacy category+location filter |
| GET | `/api/attributes/subcategory/{id}` | attribute schema for a subcategory |
| POST | `/api/attributes/validate/{id}` | server-side combination check |
| POST | `/api/attributes/subcategory/{id}/attach` | `auth:sanctum` only |
| GET | `/api/categories/{id}/products`, `/locations/{id}/products` | delegate to `ProductController@index` |
| GET | `/api/locations/{id}/categories` | categories with active products in a room |

### 3.2 Backend behaviour that matters to the frontend

- `GET /categories` and `/locations` return the whole table, unpaginated
  (`BE app/Http/Controllers/CategoryController.php:15-19`).
- `GET /subcategories?category_id=` returns `{ category, subcategories }` and
  emits `meta.deprecated` if `location_id` is sent, which is now ignored
  (`BE app/Http/Controllers/SubcategoryController.php:26-56`).
- `GET /attributes/subcategory/{id}` returns the subcategory's attributes in
  display order, with pivot flags and option values scoped to that subcategory
  (`BE app/Http/Controllers/AttributeController.php:114-136`). This single
  endpoint is the source for both the seller specification form and the
  marketplace filter panel.
- `POST /attributes/subcategory/{id}/attach` rewrites the pivot rows
  (`attribute_id`, `is_required`, `is_filterable`, `display_order`, `help_text`)
  (`:145-180`).
- Category and location images are written with `storeAs('categories', ...)`
  (default disk) but stored paths point at `/storage/...`, which is the public
  disk (`CategoryController.php:57-67`).

### 3.3 Frontend surface

- `FE app/stores/filters.ts` — caches categories, locations, and subcategories,
  memoises failures, and exposes fetch actions.
- `FE app/composables/useProductFilters.ts` — builds the marketplace query,
  including `attributes[...]` filters.
- `FE app/composables/useProductAttributeSchema.ts` — wraps
  `/api/attributes/subcategory/{id}`.
- Marketplace pages: `categories`, `locations`, `subcategories`,
  `products/index` (including the room view that calls
  `/api/locations/{id}/categories` then `/api/locations/{id}/products`).

### 3.4 Findings

| ID | Class | Sev | Finding | Evidence |
|---|---|---|---|---|
| CAT-01 | `RISK` | **critical** | **The catalogue is writable and deletable by anyone.** `Route::apiResources` is registered outside every middleware group, and the controllers perform no authorization. Anonymous `POST`/`PUT`/`DELETE` can create, rename, or delete categories, locations, subcategories, attributes, and attribute values; deletion also unlinks image files. Verified directly in `CategoryController` and `LocationController`; the other three follow the same shape. | BE `routes/api.php:145-151`; BE `app/Http/Controllers/CategoryController.php:46-127`; BE `app/Http/Controllers/LocationController.php:95-113`; BE `app/Http/Controllers/ImprovedController.php:8-11` (no middleware) |
| CAT-02 | `RISK` | high | **Any authenticated user can rewrite the attribute schema.** `POST /attributes/subcategory/{id}/attach` requires `auth:sanctum` but no role check, so a buyer account can change which attributes are required or filterable for any subcategory. | BE `routes/api.php:406-409`; BE `app/Http/Controllers/AttributeController.php:145-180` |
| CAT-03 | `BACKEND-DEFECT` | medium | **Image storage is inconsistent between write and read paths.** Uploads use the default disk (`storeAs('categories', ...)`) while the stored URL claims `/storage/...` (public disk), and delete looks for the file under `public_path('storage/...')`. Result: uploaded taxonomy images can 404 and deletions silently miss. `FileService` uses the public disk correctly, so the two paths disagree. | BE `app/Http/Controllers/CategoryController.php:57-67,109-123`; BE `app/Http/Controllers/LocationController.php:32-56,95-113`; BE `app/Services/FileService.php:43,61` |
| CAT-04 | `WRONG` | medium | **A transient failure permanently empties the filter sidebar.** Failed requests are memoised per session, and the fetch returns early whenever the key is present, so after one network blip categories/locations never reload until a full page reload. | FE `app/stores/filters.ts:150-153,171-176,278-283` |
| CAT-05 | `UNUSED` | low | `GET /categories/{id}/products` has no frontend caller; category-first browsing goes through `GET /products?category_id=`. | BE `routes/api.php:413-416`; no FE caller |
| CAT-06 | `UNUSED` | low | `GET /subcategories/filter` has no frontend caller; the store uses `/subcategories?category_id=`. | BE `routes/api.php:403`; FE `app/stores/filters.ts:266` |
| CAT-07 | `UNUSED` | low | `POST /attributes/validate/{id}` and the `value_type` filter on `GET /attributes` are never used, so server-side combination validation is unexercised. | BE `routes/api.php:156`, `AttributeController.php:22-24,186-227` |
| CAT-08 | `DRIFT` | low | The filters store calls relative URLs (`api/categories/`, `api/locations/`, `api/subcategories/?...`) while everything else uses `/api/...`; it works only because the base URL is the site root. | FE `app/stores/filters.ts:160,219,266,318` |
| CAT-09 | `BACKEND-DEFECT` | low | `GET /categories` and `GET /locations` return unpaginated tables with no cap, so response size grows with the catalogue. | BE `app/Http/Controllers/CategoryController.php:15-19` |

### 3.5 Open questions

- Should `apiResources` be reduced to `only: ['index','show']` with admin write
  routes under a separate `role:admin` group? That is the smallest fix for CAT-01.
- Is `/subcategories/filter` intended to be removed now that the decoupling is
  done? It still exists and still accepts `location_id`.
- Should `attachToSubcategory` require an admin role, or is it meant for a
  seller-facing attribute builder?

---

## 4. Seller product lifecycle

### 4.1 Backend surface

All behind `auth:sanctum` inside the seller group (`BE routes/api.php:199-226`):

| Method | Path | Handler |
|---|---|---|
| POST | `/api/products/basic-info` | `createBasicInfo` |
| PUT | `/api/products/{product}/basic-info` | `updateBasicInfo` |
| POST | `/api/products/{product}/attributes` | `addAttributes` |
| POST | `/api/products/{product}/images` | `uploadImages` |
| POST | `/api/products/{product}/publish` | `reviewAndPublish` |
| PATCH | `/api/products/{product}/status` | `updateStatus` |
| DELETE | `/api/products/{product}` | `destroy` |
| GET | `/api/products/my-products` | `myProducts` |
| GET | `/api/products/my-stats` | `myProductStats` |
| PATCH | `/api/products/bulk-status` | `bulkUpdateStatus` |
| PUT/DELETE | `/api/products/{product}/discount` | `updateDiscount` / `removeDiscount` |

### 4.2 Backend behaviour that matters to the frontend

- **Create** (`BE app/Http/Controllers/ProductController.php:251-342`): requires
  name, description, price (`min:0`), subcategory, `manage_stock`, and
  `stock_quantity` when stock is managed. `location_ids[]` is optional. Defaults
  status to `draft`, generates a unique slug, syncs room tags, calls
  `syncAttributesFromSubcategory()`, and optionally accepts uploaded images.
  Allowed `status` values here are `draft, active, inactive`.
- **Update**: same shape; `location_ids` present replaces the tag set, absent
  leaves it untouched.
- **Attributes** (`:456-543`): validates per attribute type — `value_id` required
  for option attributes and must belong to the attribute; `custom_value`
  required for number/text and numeric for number. Attribute must belong to the
  product's subcategory. Sends a full replacement set.
- **Images** (`:548-579`): array of jpeg/png/jpg/gif up to 2 MB each; no cap on
  how many images a product may accumulate.
- **Publish** (`:584-613`): ownership + required basic fields + "any attribute
  value exists" + "any image exists", then sets `status = active`.
- **Status** (`:618-682`): sellers may only set `active` or `paused`; `denied`
  requires a reason and is admin-only. Sellers are rejected outright for `draft`
  and `denied` products (`:643-650`).
- **Delete** (`:216-232`, `ProductService::deleteProduct:981-1011`): ownership or
  admin; deletes variant and product image files, detaches attribute values, then
  deletes the product.
- **List** (`:752-792`): pagination with `current_page`, `last_page`, `per_page`,
  `total`, `has_more_pages`; filters `status`, `stock_status` (including
  `low_stock`), `keyword`, `category_id`, `subcategory_id`, `location_id`,
  `sort_by`, `sort_direction`. Eager-loads up to three images per product
  (`ProductService.php:57-70`), so list cards render thumbnails.

### 4.3 Frontend surface

- Six pages: list, create, edit, specifications, images, publish — each mapped to
  one endpoint above.
- `FE app/composables/useProductsApi.ts` — all product calls, including
  `bulkUpdateStatus` and `my-stats`.
- `FE app/stores/products.ts` — a second, partially overlapping product store
  (bulk status lives here too).
- Stepper gating: `isStepComplete` in each page decides which steps are
  reachable and when publish is allowed.

### 4.4 Findings

| ID | Class | Sev | Finding | Evidence |
|---|---|---|---|---|
| PRD-01 | `WRONG` | high | **The Actions menu offers Pause/Resume for products the API will refuse.** Every product that is not `active` gets a "Resume" action, but the backend rejects status changes for `draft` and `denied` products with 422. A draft or denied product therefore shows an action that always fails with "Failed to update product status." | BE `app/Http/Controllers/ProductController.php:643-650`; FE `app/pages/[username]/selling/products/index.vue:505-507,455-462,473-490` |
| PRD-02 | `BACKEND-DEFECT` | medium | **Publish does not verify required specifications.** It only checks that *some* attribute value row exists, and `syncAttributesFromSubcategory()` creates rows at creation time, so that check is nearly always true. Required-attribute completeness is enforced only by the frontend stepper, so a direct API call can publish a product with missing required specs. | BE `app/Http/Controllers/ProductController.php:595-601,306` |
| PRD-03 | `BACKEND-DEFECT` | medium | **`inactive` is a dead-end status.** Creation accepts `status=inactive`, but no other endpoint recognises it: status changes allow only `active/paused/denied/out_of_stock`, and the seller list filter validates the same set. A product created that way cannot be activated or filtered. | BE `app/Http/Controllers/ProductController.php:262` vs `:628-629,756` |
| PRD-04 | `DRIFT` | low | Creation accepts `price = 0`, while the UI requires a price greater than zero, so the two disagree about whether a free product is valid. | BE `app/Http/Controllers/ProductController.php:258`; FE `app/pages/[username]/selling/products/new/index.vue:216` |
| PRD-05 | `BACKEND-DEFECT` | low | There is no cap on images per product; the UI limits itself to 10 slots. Direct uploads can exceed it. | BE `app/Http/Controllers/ProductController.php:555-569`; FE `app/pages/[username]/selling/products/[slug]/images.vue:122` |
| PRD-06 | `UNUSED` | low | Bulk status is implemented end to end in the client (`useProductsApi`, `stores/products`) but no page exposes a bulk action, so `PATCH /products/bulk-status` is never called. | BE `routes/api.php:218`; FE `app/composables/useProductsApi.ts:261`, `stores/products.ts:179` |
| PRD-07 | `UNUSED` | low | Discount management (`PUT/DELETE /products/{id}/discount`) has no frontend caller at all. | BE `routes/api.php:390-391` |
| PRD-08 | `UNUSED` | low | The list endpoint supports `sort_by` (`name`, `price`, `created_at`, `updated_at`, `stock_quantity`), but the UI only ever sends `sort_direction`, so sorting is effectively descending-by-default only. | BE `app/Http/Controllers/ProductController.php:757`; FE `app/components/Filter/SellerSidebar.vue:64-70` sort options |
| PRD-09 | `DRIFT` | low | The backend accepts `stock_status=low_stock`; the seller drawer offers only "In Stock" and "Out of Stock". | BE `app/Http/Controllers/ProductController.php:759`; FE `app/pages/[username]/selling/products/index.vue:260-265` |
| PRD-10 | `UNUSED` | low | `myProductStats` is wired in the composable; no page-level caller found yet. Confirm against the dashboard in slice 12 before treating this as final. | BE `app/Http/Controllers/ProductController.php:794-803`; FE `app/composables/useProductsApi.ts:116` |

### 4.5 Open questions

- Should PRD-02 be fixed on the server by validating `is_required` attributes
  before `status = active`? That would make the stepper a convenience rather than
  the only guard.
- Is `inactive` (PRD-03) a leftover from an older status model, or is a
  deactivated-but-not-paused state planned?
- Should the seller Actions menu hide Resume for `draft`/`denied` and point at
  the edit/publish flow instead (PRD-01)?

---

## 5. Inventory and variants

### 5.1 Backend surface

Inventory (`auth:sanctum`, seller group — `BE routes/api.php:230-246`):

| Method | Path | Handler |
|---|---|---|
| GET | `/api/inventory/summary` | `getSummary` |
| GET | `/api/inventory/out-of-stock/products` | `getOutOfStockProducts` |
| GET | `/api/inventory/out-of-stock/variants` | `getOutOfStockVariants` |
| POST | `/api/inventory/products/{product}/adjust` | `adjustProductStock` |
| POST | `/api/inventory/variants/{variant}/adjust` | `adjustVariantStock` |
| POST | `/api/inventory/bulk-adjust` | `bulkAdjustment` |
| POST | `/api/inventory/products/{product}/manage-stock` | `setProductStockManagement` |

Variants (seller group `:221-226`, read routes public `:368-369`):

| Method | Path | Handler |
|---|---|---|
| GET | `/api/products/{productId}/variants` | `index` |
| GET | `/api/products/variants/{id}` | `show` |
| POST | `/api/products/{productId}/variants` | `store` |
| PUT | `/api/products/variants/{id}` | `update` |
| DELETE | `/api/products/variants/{id}` | `destroy` |
| POST | `/api/products/variants/batch/update` | `batchUpdate` |
| POST/DELETE | `/api/products/variants/{id}/images` | `uploadImages` / `deleteImage` |

### 5.2 Backend behaviour

- **Inventory summary and out-of-stock lists** are keyed to `auth()->id()` and
  delegate to `InventoryService` (`BE app/Http/Controllers/InventoryController.php:24-64`).
- **Adjust stock** takes an integer `quantity` (a delta) plus an optional reason,
  checks product ownership, then calls `Product::adjustStock`
  (`:69-108`). There is no bound or sign constraint on the delta.
- **Variant creation** requires `name`, `price`, and at least one attribute pair
  of `{attribute_id, value_id}`; images are optional
  (`BE app/Http/Controllers/VariantController.php:98-138`).
- **`is_variant_generator`** exists on attributes and is returned by
  `AttributeResource`, but `VariantController` never consults it: any option
  attribute can be used, and number/text attributes cannot be used at all.
- **`ProductResource` does not expose `variants`** at all — neither the list nor
  the detail payload contains them.

### 5.3 Frontend surface

None. No page, component, composable or store calls `/api/inventory/*` or any
variant endpoint. The only variant reference in the whole frontend is the optional
`variantId` argument in `useCartApi.addToCart` (`FE app/composables/useCartApi.ts:50-79`),
and nothing in the UI ever supplies a value for it.

Stock is only editable as an absolute `stock_quantity` in the create/edit form,
via `PUT /products/{id}/basic-info`.

### 5.4 Findings

| ID | Class | Sev | Finding | Evidence |
|---|---|---|---|---|
| INV-01 | `MISSING` | high | **The entire inventory subsystem is unreachable from the UI.** Seven endpoints (summary, out-of-stock products, out-of-stock variants, single/bulk adjustments, manage-stock toggle) have no frontend caller. Sellers can only overwrite the absolute quantity in the product form; there is no adjustment history, no low/out-of-stock view, and no bulk correction. | BE `routes/api.php:230-246`; no FE caller |
| INV-02 | `MISSING` | high | **Variants are entirely unsupported in the UI.** Six endpoints plus variant image upload/delete have no frontend caller, and there is no variant page, picker, or editor. | BE `routes/api.php:221-226,368-369`; no FE caller |
| INV-03 | `BACKEND-DEFECT` | high | **`ProductResource` omits `variants`.** Even if variants exist, no product response can carry them, so the marketplace detail page could not render variant options without a contract change. This is the deeper reason INV-02 is not just a UI gap. | BE `app/Http/Resources/ProductResource.php:1-128` (no `variants` key) |
| INV-04 | `DRIFT` | medium | The cart accepts a `variant_id` and the client plumbs it through, but no UI selects a variant. Any variant-priced product is added at the product's base price and without variant identity. | BE cart payload; FE `app/composables/useCartApi.ts:78-79` |
| INV-05 | `BACKEND-DEFECT` | medium | Variant creation accepts only option attributes (`value_id` mandatory) and ignores `is_variant_generator`, so variants cannot be driven by the attributes that are explicitly marked as variant generators, and number/text attributes are excluded. | BE `app/Http/Controllers/VariantController.php:105-115`; contrast `AttributeController.php:107-112` |
| INV-06 | `BACKEND-DEFECT` | low | Stock adjustment has no lower bound or sign validation, so a single request can drive stock negative or arbitrarily high and silently change `status` through `Product::adjustStock`. | BE `app/Http/Controllers/InventoryController.php:77-89`; BE `app/Models/Product.php:272-312` |
| INV-07 | `DRIFT` | low | Two different stock summaries exist: `/products/my-stats` (which includes `out_of_stock_products`) and `/inventory/summary`. Nothing indicates which one the dashboard should treat as canonical. | BE `app/Http/Controllers/ProductController.php:794-803`; BE `app/Http/Controllers/InventoryController.php:24-34` |

### 5.5 Open questions

- Is variants a planned feature or abandoned? The API is complete enough to use;
  the only blocker is the `ProductResource` omission (INV-03) plus UI.
- Should `is_variant_generator` become the gate for which attributes can define
  variants (INV-05)?
- Which stock summary should the seller dashboard adopt (INV-07)?

---

## 6. Marketplace browse and product detail

### 6.1 Backend surface

| Method | Path | Notes |
|---|---|---|
| GET | `/api/products` | listing with filters, always `status = active` |
| GET | `/api/products/top`, `/trending`, `/featured` | ranked lists, limit 10 |
| GET | `/api/products/{product}`, `/slug/{slug}` | detail (`ProductResource`) |
| GET | `/api/products/{product}/attributes` | attribute values for a product |
| GET | `/api/products/{productId}/variants`, `/products/variants/{id}` | read-only variants |

### 6.2 Backend behaviour

- **Listing** (`BE app/Http/Controllers/ProductController.php:68-148`): validates
  `per_page` (max 100), `search`/`keyword`, `category_id`, `subcategory_id`
  (single or array), `location_id` (single or array), `min_price`/`max_price`,
  `is_featured`, `seller_id`, `sort_by`, `sort_direction`, `stock_status`, and
  `attributes`. It forces `status = active`, returns `ProductListResource` plus
  `pagination` and a `filters` block (`available_locations`,
  `available_attributes` limited to `is_filterable`, `price_range`).
- **Attribute filtering is implemented server-side** for both contract shapes:
  `attributes[{id}][]={valueId}` and `attributes[{id}][min|max]`
  (`BE app/Services/ProductService.php:163-190,283-290`), which matches what the
  marketplace filter panel builds.
- **Ranked lists** filter `status = active` and eager-load category, subcategory,
  images, locations, and seller (`ProductController.php:907-937`). Featured is
  "top + `is_featured`".
- **Detail** eager-loads category, subcategory, images, locations,
  `attributeValues.attribute`, and seller, and returns `ProductResource`
  (`:182-211`).
- **`ProductListResource` shape** (`BE app/Http/Resources/ProductListResource.php`):
  `price` and `discountPrice` are **both** the discounted price, the original
  lives in `previous_price`; `category`/`subcategory` are **names (strings)**
  and only present when the relation is loaded; `locations` is present only when
  loaded; the review field is `active_reviews_count`.

### 6.3 Frontend surface

- `FE app/pages/marketplace/index.vue` — landing with three carousels
  (`ProductShowcase` per endpoint).
- `FE app/pages/marketplace/products/index.vue` — grid, filters, search, sort
  modes, room-grouped view.
- `FE app/pages/marketplace/products/[product].vue` — detail with tabbed
  description/specs and reviews.
- `FE app/components/Products/Card/Index.vue` — shared card (price, sale badge,
  rating, review/sales counts, room chips).
- `FE app/composables/useProductFilters.ts`, `useProductsCarousel.ts`.

Confirmed working on both sides: listing forces active-only, `params.search`
maps to the backend `search` parameter (`products/index.vue:650-651`), and the
attribute filter format matches the server parser.

### 6.4 Findings

| ID | Class | Sev | Finding | Evidence |
|---|---|---|---|---|
| MKT-01 | `DRIFT` | medium | **Room chips never appear on the marketplace grid.** The card renders a location when given one, and carousels supply it, but the listing endpoint does not eager-load `locations` (`searchProducts` non-detailed loads only `user` and `images`), so `ProductListResource.locations` is omitted and every grid card silently loses its room chip. | BE `app/Services/ProductService.php:57-70`; BE `app/Http/Resources/ProductListResource.php:49-51`; FE `app/pages/marketplace/products/index.vue:133,151` |
| MKT-02 | `DRIFT` | medium | **Home carousel cards bind three fields the API never returns.** `ProductShowcase` passes `product.rating`, `product.reviewCount`, and `product.salesCount`; `ProductListResource` exposes none of them (it returns `active_reviews_count`, which is unused). Ratings, review counts, and "sold" counts are therefore always empty on the home page. | FE `app/components/Carousels/ProductShowcase.vue:44-53`; BE `app/Http/Resources/ProductListResource.php:22-54` |
| MKT-03 | `DRIFT` | low | The carousel omits `:discountPrice`, so a discounted product shows no "Sale" badge or struck-through original there, while the grid does. | FE `app/components/Carousels/ProductShowcase.vue:44-53` vs `products/index.vue:122-133` |
| MKT-04 | `BACKEND-DEFECT` | low | The list contract names the discounted value twice: `price` and `discountPrice` are both `getDiscountedPrice()`, while the original sits in `previous_price`. The UI then binds its `discountPrice` prop to `previous_price`, so a prop named "discount" actually carries the original price. This naming is what makes MKT-03 easy to get wrong. | BE `app/Http/Resources/ProductListResource.php:27-34`; FE `app/pages/marketplace/products/index.vue:128,146` |
| MKT-05 | `WRONG` | medium | **Choosing a ranking mode silently discards every filter.** When `sortMode` is `top`, `trending`, or `featured`, `loadProducts` returns early after calling the ranked endpoint with only `per_page` and `page` — category, room, price, and attribute filters are dropped without notice. | FE `app/pages/marketplace/products/index.vue:636-648` |
| MKT-06 | `DRIFT` | low | The detail page issues a second request to `/products/{id}/attributes` although the detail payload already contains `attributes`; the extra round-trip is redundant and can disagree with the first payload. | BE `app/Http/Controllers/ProductController.php:185-202`; FE `app/pages/marketplace/products/[product].vue:111-122` |
| MKT-07 | `DRIFT` | low | List and detail disagree on shape: `category`/`subcategory` are strings in the list resource and objects in the detail resource. Any component reused across both must handle both. | BE `app/Http/Resources/ProductListResource.php:45-46` vs `ProductResource.php:46-47`; FE `app/components/Products/Page/Details.vue:15,21` |
| MKT-08 | `UNUSED` | low | `sales_count`, `trending_score`, and `review_count` are computed for ranking but never exposed by the resource, so ranking is unexplainable in the UI. | BE `app/Http/Controllers/ProductController.php:916-937`; BE `app/Http/Resources/ProductListResource.php:47` |
| MKT-09 | `UNUSED` | low | The public variant read endpoints are unused by the UI — cross-reference `INV-02` and `INV-03`; the missing `variants` key in the resource blocks any consumer. | BE `routes/api.php:368-369` |

### 6.5 Open questions

- Should `searchProducts` load `locations` for the list view (MKT-01), or should
  the card stop advertising room chips? The decoupling document claims list items
  carry rooms, so the endpoint looks like the side that drifted.
- Is ranking mode meant to replace filters or refine them (MKT-05)? Today it
  replaces them.
- Should `ProductListResource` expose `rating`/`review_count`/`sales_count`
  (MKT-02, MKT-08), given the card already renders those slots?

---

## 7. Cart

### 7.1 Backend surface

`BE routes/api.php:172-178`, with guest access supported through a session cookie:

| Method | Path | Handler |
|---|---|---|
| GET | `/api/cart` | `viewCart` (sets `cart_session_id` for guests) |
| POST | `/api/cart/items` | `addToCart` |
| PUT | `/api/cart/items/{id}` | `updateCartItem` |
| DELETE | `/api/cart/items/{id}` | `deleteCartItem` |
| DELETE | `/api/cart` | `clearCart` |
| POST | `/api/cart/transfer` | `transferGuestCart` |
| GET | `/api/cart/transfer-after-login` | `transferGuestCart` |

### 7.2 Backend behaviour

- The cart is resolved by user id or by `cart_session_id` cookie
  (`BE app/Services/CartService.php:23-96`).
- **Add** accepts `product_id` *or* `variant_id` plus `quantity` (min 1), and
  serialises concurrent additions with a row lock
  (`CartService.php:97-156`). There is no check on product status, stock, or a
  maximum quantity.
- **Update quantity** simply writes the new value; there is no stock or
  availability validation (`:165-175`).
- **Contents** computes per-item price using the active discount, sets
  `price/original_price/discount_amount/subtotal` on each item, and returns
  `total_price`, `item_count`, `total_quantity`, `totals`, and `session_id` for
  guests (`:210-289`).
- **Guest transfer** reads the *server-side* cart for the session cookie and
  merges it into the user cart (`CartController.php:295-340`).

### 7.3 Frontend surface

- `FE app/stores/cart.ts` — items, computed `subtotal`/`total`/`totalItems`.
- `FE app/composables/useCartApi.ts` — all cart calls; branches on
  `isAuthenticated` to use localStorage for guests.
- `FE app/composables/useGuestCart.ts` — localStorage cart, used while logged out.
- `FE app/pages/[username]/buying/cart/index.vue` — cart page.
- Login, signup, and OAuth callback all attempt a guest-cart transfer.

Confirmed working: guest items are transferred by **re-adding each item**
through `POST /cart/items` (`useCartApi.ts:248-262`), not through the server
transfer endpoint, and per-item subtotals come from the service so the page's
fallback calculation is rarely used.

### 7.4 Findings

| ID | Class | Sev | Finding | Evidence |
|---|---|---|---|---|
| CRT-01 | `BACKEND-DEFECT` | high | **Anything can be added to the cart.** No check on product `status`, stock, or quantity ceiling. A paused or draft product, an out-of-stock product, and a quantity above stock all succeed. Invalid carts are only caught later, at checkout. | BE `app/Services/CartService.php:97-123`; BE `app/Http/Controllers/CartController.php:97-110` |
| CRT-02 | `BACKEND-DEFECT` | medium | Quantity updates are equally unvalidated, so a cart can be edited into an unfillable state after the fact. | BE `app/Services/CartService.php:165-175` |
| CRT-03 | `DRIFT` | medium | `CartItemResource` exposes `is_available`, `stock_status`, and `max_quantity`, but `getCartContents` never populates them, so they are always absent. The client is therefore unable to show stock state even though the contract implies it can. | BE `app/Http/Resources/CartItemResource.php:48-50`; BE `app/Services/CartService.php:220-271` |
| CRT-04 | `UNUSED` | medium | **Two guest-cart implementations exist and only one is used.** The server keeps a cookie-keyed guest cart plus `POST /cart/transfer` and `GET /cart/transfer-after-login`; the frontend never adds guest items to the server cart and never calls either transfer route. | BE `routes/api.php:177,311-313`; FE `app/composables/useGuestCart.ts:1-139`; FE `app/composables/useCartApi.ts:57-70,248-262` |
| CRT-05 | `DRIFT` | medium | Guest transfer drops variant identity: it re-adds with `item.product_id` and `item.quantity` only, so a guest cart containing variants becomes base products on login. | FE `app/composables/useCartApi.ts:258-259` |
| CRT-06 | `DRIFT` | low | The cart page ignores the server's `totals` and recomputes from item fields. That contradicts the documented rule that the server is authoritative for prices (and means a missing `subtotal` silently falls back to `quantity × price`). | FE `app/stores/cart.ts:34-46`; BE `app/Services/CartService.php:275-285` |
| CRT-07 | `DEAD` | low | `useCartApi.clearCart` calls `DELETE /api/cart/clear`, but the real route is `DELETE /api/cart`. It is currently unreferenced by any page, so the wrong path has not surfaced yet. | FE `app/composables/useCartApi.ts:219`; BE `routes/api.php:177` |
| CRT-08 | `DRIFT` | low | Two item shapes coexist: `getCartContents` builds a lightweight item array, while `CartResource` serialises `CartItemResource`, which embeds a full `ProductResource`. Consumers get an unexpectedly heavy payload, and the two shapes differ. | BE `app/Services/CartService.php:236-270`; BE `app/Http/Resources/CartItemResource.php:42-44` |

### 7.5 Open questions

- Should adding to cart validate status and stock (CRT-01/02), or is checkout the
  only gate by design? Today nothing prevents a cart full of unavailable items.
- Should the unused server-side guest cart be removed (CRT-04), or should the
  frontend switch to it so the transfer endpoint becomes meaningful?
- After a successful payment the cart page only clears local state; whether the
  server cart is cleared is checked in slice 8 (checkout and payments).

---

## 8. Checkout and payments

### 8.1 Backend surface

| Method | Path | Auth | Handler |
|---|---|---|---|
| POST | `/api/checkout/calculate` | public (`throttle:30,1`) | `calculateTotals` |
| GET | `/api/checkout/shipping-methods` | public | `getShippingMethods` |
| GET | `/api/checkout/payment-methods` | public | `getPaymentMethods` |
| POST | `/api/checkout/place-order` | `auth`, `throttle:10,1` | `placeOrder` |
| POST | `/api/payments/orders/{orderNumber}/initialize` | `auth` | `initialize` |
| GET | `/api/payments/verify` | `auth`, `throttle:20,1` | `verify` |
| GET | `/api/payments/paystack/callback` | public | `callback` |
| POST | `/api/payments/paystack/webhook` | public | `webhook` |

### 8.2 Backend behaviour

- **Calculate** reads the current cart, validates an optional shipping method,
  and returns a server-side `CheckoutResource` (totals, shipping, tax)
  (`BE app/Http/Controllers/CheckoutController.php:39-73`).
- **Place order** requires the full shipping address block (`:88-98`), rejects an
  empty cart (`:112-114`), then `OrderService::createOrder` re-validates every
  line item — product availability (`OrderService.php:80`) and stock
  (`:83-85`) — decrements stock (`:146-148`), **clears the cart** (`:153`), and
  finally Paystack is initialised (`CheckoutController.php:117`).
- On any exception after the order exists, the pending order is cancelled and
  stock restored (`:129-136`).
- **Verify** is scoped to the authenticated user and enforces the reference
  format (`PaymentController.php:34-51`); the **webhook** verifies the Paystack
  signature header before processing (`:112-122`); the **callback** verifies then
  redirects to the frontend (`:64-96`).

### 8.3 Frontend surface

- `FE app/pages/[username]/buying/checkout.vue` — address form, calls
  `calculateCheckout` then `placeOrder`, redirects to Paystack.
- `FE app/pages/[username]/buying/payment.vue` — landing after Paystack, calls
  `verifyPayment(reference)` (or `getOrder`), clears the local cart on success.
- `FE app/composables/useOrdersApi.ts` — `calculateCheckout`, `placeOrder`,
  `verifyPayment`.

Confirmed working: place-order is a single call that creates the order and
returns `payment.authorization_url` + `payment.reference`, so the separate
`payments/initialize` endpoint is not needed; verification is user-scoped, and
the webhook signature is checked.

### 8.4 Findings

| ID | Class | Sev | Finding | Evidence |
|---|---|---|---|---|
| PAY-01 | `BACKEND-DEFECT` | high | **Stock is decremented and the cart cleared before payment is taken.** `createOrder` clears the cart and decrements stock, then Paystack is initialised. If the buyer abandons the payment, the result is a pending order holding reserved stock and an empty cart. Only an explicit cancellation restores stock, and no expiry/reconciliation job is visible in the code. | BE `app/Services/OrderService.php:146-153`; BE `app/Http/Controllers/CheckoutController.php:116-117`; BE `app/Services/OrderService.php:220-240` |
| PAY-02 | `DRIFT` | medium | **The checkout page calculates server totals and then discards them.** It calls `calculateCheckout`, checks only `status`, and renders the order summary from client-side cart values with no shipping or tax. The amount the user sees can therefore differ from the amount they are charged. | FE `app/pages/[username]/buying/checkout.vue:97-99,28-39`; BE `app/Http/Controllers/CheckoutController.php:39-73` |
| PAY-03 | `UNUSED` | low | `/checkout/shipping-methods` and `/checkout/payment-methods` are never called; there is no shipping-method or payment-method picker, so the server default always applies. | BE `routes/api.php:165,168`; no FE caller |
| PAY-04 | `UNUSED` | low | `/payments/orders/{orderNumber}/initialize` has no caller; initialisation happens inside place-order. | BE `app/Http/Controllers/PaymentController.php:18-31`; no FE caller |
| PAY-05 | `DRIFT` | low | Both checkout and payment pages still use legacy colour utilities (`border-accent-200`, `text-accent-600`, `bg-accent-50`, `text-green-600`, `bg-secondary`), so they are outside the design-system migration the seller pages went through. | FE `app/pages/[username]/buying/checkout.vue:5-38`; FE `app/pages/[username]/buying/payment.vue:3-14` |
| PAY-06 | `DEAD` | low | Checkout pushes the payment route and then immediately calls `window.location.assign`, so the route push is redundant and races the redirect. | FE `app/pages/[username]/buying/checkout.vue:107-112` |
| PAY-07 | `DRIFT` | low | Payment success is inferred with four fallbacks (`is_paid`, `paid_at`, `payment.status`, `status`), which suggests the verification payload is not a settled contract. | FE `app/pages/[username]/buying/payment.vue:45-47` |

### 8.5 Open questions

- Should stock be reserved at order creation (current behaviour) or only on a
  confirmed payment? If reservation stays, there needs to be an expiry that
  cancels unpaid orders and restocks (PAY-01).
- Should checkout display the server-calculated total, including shipping (PAY-02)?
- Do shipping and payment method selection belong in this release, or should the
  unused endpoints be removed (PAY-03)?

---

## 9. Orders (buyer and seller)

### 9.1 Backend surface

| Method | Path | Auth | Handler |
|---|---|---|---|
| GET | `/api/orders` | `auth` | `OrderController@index` |
| GET | `/api/orders/{orderNumber}` | `auth` | `show` |
| POST | `/api/orders/{orderNumber}/cancel` | `auth`, `throttle:10,1` | `cancel` |
| GET | `/api/sellers/seller/orders` | `auth` | `SellerOrderController@index` |
| GET | `/api/sellers/seller/orders/{id}` | `auth` | `show` |
| PUT | `/api/sellers/seller/orders/{id}/status` | `auth` | `updateStatus` |

### 9.2 Backend behaviour

- **Buyer list** returns an unpaginated `OrderResource` collection for the
  authenticated user (`BE app/Http/Controllers/OrderController.php:32-44`); there
  is no status filter or pagination parameter.
- **Buyer detail** is keyed by `order_number`, not the database id (`:52-70`).
- **Cancel** is restricted to `pending` orders and returns `409` for conflicts
  (`:79-111`).
- **Seller list** returns orders containing the seller's products, projected
  through `SellerOrderResource` (`BE app/Services/SellerOrderService.php:20-53`).
- **Seller status update** validates the enum
  `processing|shipped|delivered|cancelled` (`SellerOrderController.php:84`), then
  enforces: paid-only processing (`SellerOrderService.php:110-112`), no seller
  cancellation of paid orders (`:114-116`), and per-item transition rules
  (`:128-131`). It updates **item** statuses, writes the matching timestamp
  (`:139-155`), then derives the overall order status from the item statuses
  (`:187-212`).
- Overall order status therefore moves `pending → processing → shipped →
  delivered` or `cancelled`; a `completed` value is never written.

### 9.3 Frontend surface

- `FE app/pages/[username]/buying/orders/index.vue` — status tabs, client-side
  filtering, link to detail.
- `FE app/pages/[username]/buying/orders/[id].vue` — detail, cancel when
  `pending && !is_paid`.
- `FE app/pages/[username]/selling/orders/index.vue` — seller grid with a
  per-order status `<select>`.
- `FE app/composables/useOrdersApi.ts` — `getOrders`, `getSellerOrders`,
  `getOrder`, `cancelOrder`, `updateSellerOrderStatus`.

Confirmed working: the buyer cancel button's condition matches the backend guard,
and seller transitions are validated server-side (paid-only, no paid
cancellation, per-item transitions), so the client cannot force an illegal move.

### 9.4 Findings

| ID | Class | Sev | Finding | Evidence |
|---|---|---|---|---|
| ORD-01 | `WRONG` | high | **Every seller order card shows ₦0.** The page renders `order.total`, but `SellerOrderResource` never exposes `total` — it exposes `seller_subtotal`. The client passes the payload through unchanged, so the formatter receives `undefined` and prints 0. | FE `app/pages/[username]/selling/orders/index.vue:159`; BE `app/Http/Resources/SellerOrderResource.php:42-44`; FE `app/composables/useOrdersApi.ts:74-77` |
| ORD-02 | `WRONG` | medium | **The seller status dropdown offers states the API rejects, and a failed update sticks locally.** Options include `pending` and `completed`, which are not in the accepted enum. Because the control uses `v-model="order.status"`, the local object is mutated before the request; when the API returns 422 the card keeps displaying the rejected status with no revert. | FE `app/pages/[username]/selling/orders/index.vue:20-21,167-176`; BE `app/Http/Controllers/SellerOrderController.php:84` |
| ORD-03 | `DRIFT` | medium | **The `completed` order status is a UI fiction.** The buyer page has a `completed` tab, label, and colour, but no backend path ever writes `completed` to an order; overall status stops at `delivered`. That tab is permanently empty. | FE `app/pages/[username]/buying/orders/index.vue:100-118`; BE `app/Services/SellerOrderService.php:187-212` |
| ORD-04 | `BACKEND-DEFECT` | medium | Both order lists are unpaginated collections with no server-side filter, so the UI's status tabs require fetching every order the user or seller has ever had. This degrades as data grows and cannot be paginated without a contract change. | BE `app/Http/Controllers/OrderController.php:32-44`; BE `app/Services/SellerOrderService.php:20-53`; FE client-side filtering at `selling/orders/index.vue:28` and `buying/orders/index.vue:95-97` |
| ORD-05 | `DRIFT` | low | The buyer order detail page still uses legacy colour utilities (`border-accent-200`, `bg-accent-50`, `text-primary`, `border-red-200`), unlike the seller pages. | FE `app/pages/[username]/buying/orders/[id].vue:4-31` |
| ORD-06 | `DRIFT` | low | Buyer cancellation uses a native `window.confirm` instead of a design-system modal, unlike the seller product modals. | FE `app/pages/[username]/buying/orders/[id].vue:60` |
| ORD-07 | `UNUSED` | low | `GET /api/sellers/seller/orders/{id}` has no frontend caller; the seller grid uses the list payload only. | BE `routes/api.php:262`; no FE caller |
| ORD-08 | `DRIFT` | low | Seller status is a per-**item** concept server-side: the endpoint updates item rows and then derives the overall order status, which may not equal the value selected. The UI presents it as a single per-order status, so a successful update can leave the badge showing something other than what the seller chose. | BE `app/Services/SellerOrderService.php:128-212`; FE `app/pages/[username]/selling/orders/index.vue:163-177` |

### 9.5 Open questions

- Should `SellerOrderResource` expose `total` (or should the card use
  `seller_subtotal`)? ORD-01 is a one-line fix on either side, but the intended
  label ("order total" vs "your share") matters.
- Is `completed` meant to exist as a terminal state (ORD-03), or should the UI
  stop offering it?
- Should order lists be paginated with a `status` filter before volume grows
  (ORD-04)?

---

## 10. Reviews

### 10.1 Backend surface

`BE routes/api.php:376-383`:

| Method | Path | Auth | Handler |
|---|---|---|---|
| GET | `/api/products/{product}/reviews` | public | `ReviewController@index` |
| POST | `/api/products/{product}/reviews` | `auth:sanctum` | `store` |
| PATCH | `/api/reviews/{id}` | `auth:sanctum` | `update` |
| DELETE | `/api/reviews/{id}` | `auth:sanctum` | `destroy` |
| POST | `/api/reviews/{id}/reply` | `auth:sanctum` | `reply` |
| POST | `/api/reviews/{id}/flag` | `auth:sanctum` | `flag` |
| POST | `/api/reviews/{id}/helpful` | `auth:sanctum` | `helpful` |

### 10.2 Backend behaviour

- **Create** requires a purchase that has been received and blocks a second
  top-level review by the same user (`BE app/Http/Controllers/ReviewController.php:35-42`).
  It requires four aspect ratings, each 1–5: `value_for_money`,
  `true_to_description`, `product_quality`, `shipping` (`:44-48`).
- **Update** checks ownership manually (`:67-68`); **destroy** uses
  `$this->authorize('delete', $review)` (`:91`).
- **Replies, flags, and helpful votes** are implemented with their own validation
  (`:98-172`).
- `ReviewResource` exposes aspect ratings, comment, images, nested `replies`,
  computed `overall_rating`, `helpful_votes`, and a **hardcoded**
  `verified_purchase: true` (`BE app/Http/Resources/ReviewResource.php:36-40`).
- `ProductResource` nests review data under `review_summary`
  (`overall_rating`, `review_count`) and an optional `latest_reviews` block that
  only appears when the `reviews` relation is loaded
  (`ProductResource.php:81-114`).

### 10.3 Frontend surface

- `FE app/components/Products/Page/Review/Index.vue` — review section on the
  product page, plus `Breakdown.vue` (distribution) and `Review/Item.vue`.
- `FE app/components/Products/Page/Details.vue` — header rating.
- No review form, reply form, flag action, or helpful-vote control exists
  anywhere in the frontend, and no component calls any `/reviews` endpoint.

### 10.4 Findings

| ID | Class | Sev | Finding | Evidence |
|---|---|---|---|---|
| REV-01 | `WRONG` | high | **Reviews can never render on the product page.** The components read `product.review_count`, `product.reviews`, and `product.rating`, but the detail payload nests them as `review_summary.review_count`, `review_summary.overall_rating`, and (never-loaded) `latest_reviews`. Every product therefore shows "No reviews yet", a zero count, and zero stars, even when reviews exist. | FE `app/components/Products/Page/Review/Index.vue:69-76`; FE `app/components/Products/Page/Details.vue:32-34`; BE `app/Http/Resources/ProductResource.php:81-114` |
| REV-02 | `WRONG` | high | **The rating breakdown is fabricated.** The distribution chart is a hardcoded array (60%, 15%, 5%, 5%, 15%) that is identical for every product and unrelated to stored reviews. | FE `app/components/Products/Page/Review/Index.vue:78-85` |
| REV-03 | `MISSING` | high | **There is no way to write, edit, reply to, flag, or vote on a review.** All seven review endpoints are unreachable from the UI: no form exists, so `store`, `update`, `reply`, `flag`, and `helpful` have no caller. The purchase-gating the backend implements is therefore also untested in practice. | BE `routes/api.php:376-383`; no FE caller |
| REV-04 | `DRIFT` | low | **Review authorization was inconsistent, not broken.** `destroy` goes through `ReviewPolicy`, which is registered in `AuthServiceProvider` and allows the author or an admin, so deletion worked. `update` instead used a manual ownership check that also blocked admins, so the two paths disagreed about who may modify a review. | BE `app/Http/Controllers/ReviewController.php:63-68` vs `:87-92`; BE `app/Policies/ReviewPolicy.php:13-15`; BE `app/Providers/AuthServiceProvider.php:29-30` |
| REV-05 | `BACKEND-DEFECT` | low | `verified_purchase` is hardcoded `true` for every review instead of being derived. | BE `app/Http/Resources/ReviewResource.php:39` |
| REV-06 | `DRIFT` | low | `latest_reviews` is a designed part of the detail contract but the detail endpoint never loads the `reviews` relation, so the block is always absent. | BE `app/Http/Resources/ProductResource.php:94-114`; BE `app/Http/Controllers/ProductController.php:185-196` |
| REV-07 | `RISK` | low | Review `images` are passed through raw rather than through an image resource, so the shape depends on how the column is stored. | BE `app/Http/Resources/ReviewResource.php:30` |

### 10.5 Open questions

- Should the product page read `review_summary` and `latest_reviews` (REV-01), or
  should the detail endpoint flatten them to the names the UI expects? Either
  works; the current state matches neither.
- Should the distribution chart be computed from real aspect ratings (REV-02)?
- Is review submission in scope for this release (REV-03)? Without it, reviews
  can only enter the system through the API.
- Should `destroy` switch to the manual ownership check used by `update`
  (REV-04), or should a `ReviewPolicy` be added?

---

## 11. Notifications and email

### 11.1 Backend surface

All under the `sellers` prefix (`BE routes/api.php:268-290`):

| Method | Path | Handler |
|---|---|---|
| GET | `/api/sellers/notifications` | `index` (paginated) |
| GET | `/api/sellers/notifications/unread-count` | `getUnreadCount` |
| POST | `/api/sellers/notifications/{id}/read` | `markAsRead` |
| POST | `/api/sellers/notifications/mark-all-read` | `markAllAsRead` |
| DELETE | `/api/sellers/notifications/{id}` | `destroy` |
| GET | `/api/sellers/notifications/preferences` | `getPreferences` |
| PUT | `/api/sellers/notifications/preferences` | `updatePreferences` |

### 11.2 Backend behaviour

- `NotificationService` persists in-app notifications and owns read/unread
  bookkeeping (`BE app/Services/NotificationService.php:32-48,403-485`).
- Notifications are created by event listeners, not by controllers:
  `SendProductNotifications` (first product submitted, approval, denial),
  `SendOrderNotifications`, and `SendCartNotifications` (abandoned cart)
  (`BE app/Listeners/*.php`).
- `notifyLowStock()` and `notifyOutOfStock()` exist but are **never called**
  (`NotificationService.php:250-303`).
- Email goes through `EmailService::dispatchEmail`, which **queues by default**
  and only sends inline when the mail is flagged critical or the queue driver is
  `sync` (`BE app/Services/EmailService.php:27-56`). It covers verification,
  password reset, 2FA, order confirmation, welcome, and seller status mail
  (`:126-602`).

### 11.3 Frontend surface

Two bell buttons exist and neither does anything:

- `FE app/components/layouts/Dashboard.vue:60-67` — a button with an
  `aria-label="Notifications"` and no click handler.
- `FE app/components/Navigation/NavBar/Mobile.vue:34-37` — same, inside a menu
  item with no action.

There is no notifications page, composable, store, or API call anywhere in the
frontend. The indicator dot is hardcoded: `hasNotifications = ref(true)`
(`FE app/components/Navigation/NavBar/Index.vue:232`).

### 11.4 Findings

| ID | Class | Sev | Finding | Evidence |
|---|---|---|---|---|
| NOTIF-01 | `MISSING` | high | **Notifications have no user interface at all.** All seven endpoints are unreachable; the two bell buttons have no handlers, and the unread indicator is a hardcoded `true`, so it shows a dot permanently whether or not anything exists. Users can never see, read, or delete the notifications the backend is generating for them. | BE `routes/api.php:268-290`; FE `app/components/layouts/Dashboard.vue:60-67`; FE `app/components/Navigation/NavBar/Mobile.vue:34-37`; FE `app/components/Navigation/NavBar/Index.vue:232` |
| NOTIF-02 | `BACKEND-DEFECT` | low | Notifications are routed under `/api/sellers/notifications`, which implies seller-only scope, but the data is user-wide (buyers receive order notifications too). The route shape misleads any client looking for `/api/notifications`. | BE `routes/api.php:249-290` |
| NOTIF-03 | `RISK` | medium | **Email delivery depends on a queue worker.** `dispatchEmail` queues unless the mail is critical or the queue is `sync`. With no worker running, verification and password-reset messages are never delivered, and the signup flow still reports success (see `A-07`). This is an operational prerequisite that is not visible from the UI. | BE `app/Services/EmailService.php:27-56`; `BE migrations/2025_10_07_160738_create_jobs_table.php` |
| NOTIF-04 | `UNUSED` | low | `notifyLowStock()` and `notifyOutOfStock()` are implemented but never invoked, so low-stock and out-of-stock alerts do not exist despite the inventory endpoints that could drive them. | BE `app/Services/NotificationService.php:250-303`; no caller |
| NOTIF-05 | `DRIFT` | low | The notification preference endpoints are unused as well; there is no UI to opt in or out of notification types, so preferences can only be changed through the API. | BE `routes/api.php:286-289`; no FE caller |

### 11.5 Open questions

- Is a notifications panel in scope? The backend, the listeners, and the triggers
  are all in place; only the UI and a poll/subscribe mechanism are missing
  (NOTIF-01).
- Should the bell show a real unread count (`GET /unread-count`) rather than a
  hardcoded dot?
- Which mail is "critical" (sent inline) versus queued? Verification and reset
  are the ones users are blocked on, so they may deserve inline delivery
  (NOTIF-03).

---

## 12. Seller dashboard, stats and earnings

### 12.1 Backend surface

| Method | Path | Returns |
|---|---|---|
| GET | `/api/products/my-stats` | `getSellerProductStats` aggregate |
| GET | `/api/inventory/summary` | stock summary from `InventoryService` |
| GET | `/api/sellers/seller/orders` | seller orders (used by the dashboard) |
| GET | `/api/products/my-products` | seller products (used by the dashboard) |

There is **no earnings, balance, payout, or withdrawal endpoint** anywhere in the
route file.

`getSellerProductStats` is a single aggregate query returning `total_products`,
status breakdown (`active`, `draft`, `paused`, `denied`, `out_of_stock`),
`products_with_stock`, `low_stock_products`, `zero_stock_products`,
`avg_stock_quantity`, `total_stock_quantity`, `completion_rate`, and
`stock_health` (`BE app/Services/ProductService.php:1016-1066`).

### 12.2 Frontend surface

- `FE app/pages/[username]/selling/dashboard.vue` — four KPI cards computed
  client-side from `fetchMyProducts({ per_page: 6 })` and `getSellerOrders()`.
- `FE app/pages/[username]/selling/earnings/index.vue` — four KPI cards and a
  transactions table.

### 12.3 Findings

| ID | Class | Sev | Finding | Evidence |
|---|---|---|---|---|
| SD-01 | `MISSING` | high | **There is no earnings backend at all.** No balance, payout, transaction, or withdrawal endpoint exists in `routes/api.php`, so a seller cannot see what they have earned or been paid. The earnings page has nothing real to fetch. | BE `routes/api.php:1-427` (no earnings/payout routes); FE `app/pages/[username]/selling/earnings/index.vue:1-85` |
| SD-02 | `WRONG` | high | **The earnings page is a static mock presented as live data.** The four KPI amounts are a hardcoded array of zeros, and the transactions table starts as an empty array that nothing ever fills. The page always renders ₦0.00 with no error or "not available" state. | FE `app/pages/[username]/selling/earnings/index.vue:19-26` |
| SD-03 | `WRONG` | high | **Dashboard "Total Earnings" is always ₦0.** It sums `o.total` over completed orders, but `getSellerOrders` returns `SellerOrderResource`, which exposes `seller_subtotal` and no `total`. The same root cause as `ORD-01`. | FE `app/pages/[username]/selling/dashboard.vue:38-41`; BE `app/Http/Resources/SellerOrderResource.php:42-44` |
| SD-04 | `WRONG` | medium | Dashboard "Your Products" shows at most 6. The count uses the fetched array length after requesting `per_page: 6`, while the real total is available in `pagination.total`. | FE `app/pages/[username]/selling/dashboard.vue:43-48,67` |
| SD-05 | `UNUSED` | medium | The rich seller statistics endpoint is unused. `/products/my-stats` already returns status breakdown, low/zero stock counts, completion rate, and stock health, and `/inventory/summary` duplicates part of it — yet the dashboard recomputes four numbers from raw lists instead. | BE `app/Services/ProductService.php:1016-1066`; BE `app/Http/Controllers/InventoryController.php:24-34`; no FE caller |
| SD-06 | `DRIFT` | low | Dashboard "Completed Orders" filters on `completed` or `delivered`, but `completed` is never written (cross-reference `ORD-03`), so the label describes only delivered orders. | FE `app/pages/[username]/selling/dashboard.vue:35-37`; BE `app/Services/SellerOrderService.php:187-212` |

### 12.4 Open questions

- Are seller earnings and payouts in scope? If yes, the backend contract needs to
  be designed first (SD-01); the page cannot become real without it.
- Should the dashboard move to `/products/my-stats` for its KPIs (SD-05, SD-04)
  instead of loading product and order lists purely to count them?
- Should the earnings page show an explicit "not yet available" state until the
  backend exists, rather than ₦0.00 (SD-02)?

---

## 13. Buyer dashboard and remaining pages

This slice closes the page coverage: every page under `app/pages` is now either
covered by slices 1–12 or here.

### 13.1 Backend surface

The buyer dashboard has no dedicated endpoint. It reuses:

| Method | Path | Returns |
|---|---|---|
| GET | `/api/orders` | buyer orders with `total`, `status`, `items` |
| GET | `/api/products/featured` | featured carousel |

### 13.2 Backend behaviour

`OrderResource` exposes `total`, `subtotal`, `tax`, `shipping_cost`, and the
status/timestamp flags (`BE app/Http/Resources/OrderResource.php:17-52`). Buyer
spending arithmetic therefore works, unlike the seller side where `total` is
missing (`ORD-01`).

### 13.3 Frontend surface

- `FE app/pages/[username]/buying/dashboard.vue` — four KPI cards from
  `getOrders()` plus a featured carousel.
- `FE app/pages/[username]/profile.vue` — profile card; covered by `A-10`
  (hardcoded nationality and join date).
- `FE app/pages/[username]/settings.vue` — theme only; covered by `A-02`.
- `FE app/pages/response-preview.vue` — a component demo page for `UiResponse`.

### 13.4 Findings

| ID | Class | Sev | Finding | Evidence |
|---|---|---|---|---|
| BD-01 | `WRONG` | medium | **"Items in Cart" is always 0 on a fresh visit.** The dashboard reads `cartStore.totalItems` but never loads the cart, so the number only appears if the cart page happened to run earlier in the session. A returning buyer with a full cart sees zero. | FE `app/pages/[username]/buying/dashboard.vue:58,63-69`; FE `app/stores/cart.ts:34-36` |
| BD-02 | `WRONG` | low | Order-loading failure is swallowed: the catch sets `orders = []`, so an API outage renders four zeroed KPIs with no error state, indistinguishable from a genuinely empty account. | FE `app/pages/[username]/buying/dashboard.vue:63-69` |
| BD-03 | `DRIFT` | low | "Completed Purchases" filters on `completed` or `delivered`, but `completed` is never written server-side (cross-reference `ORD-03`), so the card counts delivered orders only. | FE `app/pages/[username]/buying/dashboard.vue:30-32`; BE `app/Services/SellerOrderService.php:187-212` |
| PGS-01 | `RISK` | low | **A component demo page ships to production.** `/response-preview` is a routable page that exists only to preview `UiResponse`, is linked from nowhere, and has no environment guard — the same class of issue as the public debug routes in `A-05`, though harmless on its own. | FE `app/pages/response-preview.vue:1-30` |

### 13.5 Open questions

- Should `AppHeader`-style cart state be fetched globally (a single
  `fetchCart()` on authenticated layout mount) instead of per page, which would
  fix `BD-01` for the dashboard and any other consumer?
- Should the buyer dashboard load only what it shows rather than the full order
  history (`ORD-04`)?
- Should `response-preview` move behind a dev-only guard or be removed
  (`PGS-01`)?

---

## Corrections

### 2026-11-29 — `REV-04` withdrawn as a defect

The original entry claimed the project had no policies directory and that
deleting a review could not succeed. That was wrong. `app/Policies/ReviewPolicy.php`
exists on master, and `app/Providers/AuthServiceProvider.php:30` registers it
with `Gate::policy(Review::class, ReviewPolicy::class)`, so owner and admin
deletion worked as intended.

Cause: an early directory check missed `app/Policies/` — the same glob failure
that hid `app/Listeners/` until a code search confirmed it. The entry is now
classified as a low-severity inconsistency: `destroy` used the policy while
`update` used a manual owner check that also blocked admins.

Impact: the backend `security/p0-hardening` branch still makes those two paths
consistent, but this was never a P0 security item. `BACKEND-CONTRACT-GAPS.md`
marks it withdrawn.