# Frontend Implementation Tracker

This is the working checklist for the frontend work agreed from
`BACKEND-CONTRACT-GAPS.md` and `UI-SYSTEM-CHECKLIST.md`. Check an item only
when its stated scope is implemented and verified. Backend-led work remains
open until the backend behavior is complete and the frontend integration has
been verified against it.

## Feature and contract gaps

### P1 - Integrity

- [x] **PAY-02 - Server-authoritative checkout totals.** Checkout displays the
  subtotal, shipping, tax, and total returned by the checkout calculation API;
  submission refreshes the calculation and cannot proceed when totals are
  unavailable.
- [ ] **A-01 - 2FA login (blocked on backend contract).** The login endpoint
  returns a challenge without authenticating the user, while `/api/2fa/verify`
  requires an authenticated user and accepts only a code. The backend must
  provide a way to complete the unauthenticated challenge before the frontend
  can finish this flow.
- [x] **A-06 - Frontend signup email validation.** Reject a missing or
  malformed email before submitting signup. Backend email validation is tracked
  separately below.
- [x] **A-07 - Signup verification-email feedback.** Show whether the
  verification email was sent, failed, or its status was not returned; carry
  that state to the verification screen.

### P1 - Backend-led integrity work

These are not frontend-only fixes. Coordinate with backend implementation, then
verify that the client handles the resulting behavior and errors.

- [ ] **PAY-01 - Unpaid order reservation expiry/restock.** Backend needs
  defined reservation semantics and expiry/reconciliation; verify checkout,
  cancellation, and abandoned-payment behavior afterward.
- [ ] **CRT-01 / CRT-02 - Cart status and stock validation.** Backend must reject
  unavailable products and invalid quantities; frontend should present those
  errors and keep cart state consistent.
- [ ] **PRD-02 - Required attributes on publish.** Backend must enforce
  required-attribute completeness; verify the seller flow reports actionable
  validation errors.
- [ ] **NOTIF-03 - Email delivery guarantees.** Backend/operations must define
  queue delivery and failure behavior; frontend signup and recovery messaging
  should reflect the API result.
- [ ] **A-06 - Backend signup email validation.** Enforce email format on the
  server as well as in the frontend.
- [ ] **A-01 - 2FA challenge completion.** Reconcile the login challenge with
  the authenticated `/api/2fa/verify` route so the code can be verified before
  a user session exists (or provide another documented challenge contract).

### P2 - Backend capabilities missing from the UI

- [x] **INV-01 - Inventory management.** Seller inventory page with tracked
  product adjustments, low-stock and out-of-stock product/variant views, and
  bulk adjustments.
- [ ] **INV-02 / INV-03 - Product variants.** Seller variant management and
  buyer variant selection, pricing, images, and cart identity.
- [ ] **SD-05 - Seller dashboard metrics.** Use `/products/my-stats` and
  `/inventory/summary` for supported KPIs.
- [ ] **A-02 - Account settings.** Profile details, profile-picture upload,
  and email update beyond the existing theme preference.
- [ ] **REV-03 - Review actions.** Edit/delete own reviews, reply, mark helpful,
  and flag where supported by the API.
- [ ] **NOTIF-05 - Notification preferences.** Manage notification settings.
- [ ] **PRD-06 - Bulk product status.** Add seller bulk status actions.
- [ ] **PRD-07 - Discount management.** Add seller discount create/update and
  removal flows.

### P3 - Incorrect or placeholder UI states

- [ ] **ORD-02 - Seller order statuses.** Align status choices with
  `processing | shipped | delivered | cancelled` and display update failures.
- [ ] **ORD-03 / BD-03 - Buyer order statuses.** Remove the unused `completed`
  tab/filter and use supported order states.
- [ ] **PRD-01 - Product actions.** Hide Resume for `draft` and `denied`
  products; direct sellers to the appropriate edit/publish flow.
- [ ] **BD-02 - Buyer dashboard failures.** Show an explicit error state when
  `getOrders` fails instead of presenting zeroed KPIs as real data.
- [ ] **SD-02 - Seller earnings.** Use a real backend earnings contract if
  available; otherwise show a clear unavailable state rather than mock values.
- [ ] **MKT-01-MKT-05 - Marketplace list and ranking behavior.** Align product
  list fields (rooms, rating/review/sales counts) and ensure ranked browsing
  does not silently discard active filters.

## Design-system and UI cleanup

### Legacy icons

- [x] Migrate `Carousels/TopProducts.vue` to `UiIcon`.
- [x] Migrate `Navigation/DashboardNavBar/NavLink.vue` to `UiIcon`.
- [x] Confirm `check:ui` reports no legacy-icon warnings.
- [ ] Search all source imports for remaining `components/Ui/Icons/` usage.
- [ ] Remove `app/components/Ui/Icons/` only after no imports or runtime
  dependencies remain.

### Remaining page groups

For each group, migrate legacy colors/borders to semantic tokens and complete
light/dark and responsive QA.

- [ ] Buying: cart.
- [ ] Buying: checkout.
- [ ] Buying: payment.
- [ ] Buying: buyer orders and order detail.
- [ ] Seller onboarding pages.
- [ ] Auth pages.
- [ ] Profile and settings.
- [ ] Error page.
- [ ] Marketplace product listing.
- [ ] Marketplace categories.
- [ ] Marketplace locations.
- [ ] Marketplace subcategories.
- [ ] Gate or remove `response-preview.vue` (**PGS-01**).

## Work log

### 2026-12-01 - Checkout totals and signup feedback

- Completed PAY-02 frontend behavior: checkout renders server-calculated
  subtotal, shipping, tax, and total; invalid/missing totals are not replaced
  with client-computed values, and payment submission requires a fresh
  successful calculation.
- Completed frontend portions of A-06/A-07: validate email format before
  signup and communicate the verification-email result on the verification
  screen.
- Added focused checkout response-normalization tests; `npm.cmd run test --
  tests/unit/checkout.spec.ts` passed (2 tests).
- Build not run.

### 2026-12-01 - 2FA integration blocker

- Confirmed the documented frontend contract is insufficient for a working
  2FA screen: login returns `requires_2fa` before authenticating, but the
  verification endpoint requires an authenticated user. No speculative UI
  integration was kept; A-01 remains open for a backend contract update.

### 2026-12-01 - Inventory management

- Added the seller inventory workspace with stock summary cards, tracked
  product pagination, low-stock and out-of-stock product/variant lists,
  individual quantity adjustments, and bulk adjustments.
- Added the Inventory seller-navigation entry and API composable.
- `npm.cmd run check:ui` passed with the two existing legacy-icon warnings.
- `npm.cmd run test` passed (3 files, 11 tests). Build not run.

### Legacy icon migration

- Replaced the remaining legacy icons in TopProducts and the dashboard
  navigation with registered `UiIcon` names.
- `npm.cmd run check:ui` passed (187 files scanned, zero legacy-icon warnings).
- `npm.cmd run test` passed (3 files, 11 tests). Build not run.
