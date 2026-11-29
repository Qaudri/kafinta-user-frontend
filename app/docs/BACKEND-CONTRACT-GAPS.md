# Backend ↔ Frontend Contract Gaps

This is the consolidated action document. It answers three questions:

1. What does the backend offer that the frontend never uses, or uses wrongly?
2. What does the frontend need from the backend that does not exist yet?
3. What is broken in the backend itself?

Every row cites finding IDs from `FEATURE-AUDIT.md`, where the full evidence
(`file:line`) lives. Nothing here is repeated from that document — this is the
index you work from.

## 1. Backend capabilities the frontend never uses

| Capability | Endpoints | What the user loses | Ref |
|---|---|---|---|
| Inventory management | `/inventory/summary`, `/out-of-stock/*`, `/adjust`, `/bulk-adjust`, `/manage-stock` | No stock adjustment, low/out-of-stock view, or bulk correction. Stock is only an absolute field in the product form. | `INV-01` |
| Variants | `/products/{id}/variants` (CRUD, images, batch) | No variant creation, selection, or display anywhere. | `INV-02`, `MKT-09` |
| Notifications | `/sellers/notifications*` (7 routes) | Users never see, read, or delete notifications the backend generates. Bell buttons are inert. | `NOTIF-01` |
| Notification preferences | `GET/PUT /sellers/notifications/preferences` | No way to opt in or out. | `NOTIF-05` |
| Review authoring | `POST /products/{id}/reviews`, `PATCH/DELETE /reviews/{id}`, `reply`, `flag`, `helpful` | No way to write, edit, reply to, flag, or vote on a review. | `REV-03` |
| Seller product stats | `GET /products/my-stats` | Dashboard recomputes 4 numbers from raw lists instead of using status breakdown, low-stock counts, completion rate, stock health. | `SD-05`, `PRD-10` |
| Inventory summary | `GET /inventory/summary` | Same data source unused twice. | `SD-05` |
| Bulk status | `PATCH /products/bulk-status` | No bulk pause/activate. | `PRD-06` |
| Discounts | `PUT/DELETE /products/{id}/discount` | No seller-facing discount management, although list/detail render discounts. | `PRD-07` |
| Account settings | `PUT /user/profile`, `POST /user/profile/upload-picture`, `PATCH /user/update-email` | Settings page only has a theme toggle. | `A-02` |
| Two-factor auth | `/2fa/enable`, `/disable`, `/verify`, `/recovery-codes` | 2FA cannot be enabled or completed; a 2FA account cannot log in (see `A-01`). | `A-01` |
| User roles | `GET /user/roles` | Harmless: roles arrive inside the profile payload. | `A-03` |
| Reset-token verification | `POST /verify-reset-token` | Link-based reset still works via `reset-password/token`. | `A-04` |
| Seller profile + KYC document | `GET /sellers/{seller}`, `GET /sellers/{seller}/document` | No seller-facing document download. | `ONB-07` |
| Category-first browse | `GET /categories/{id}/products` | Category browsing goes through `/products?category_id=`. | `CAT-05` |
| Legacy subcategory filter | `GET /subcategories/filter` | Superseded by `?category_id=`. | `CAT-06` |
| Attribute combination check | `POST /attributes/validate/{id}`, `?value_type=` filter | Server-side variant validation never exercised. | `CAT-07` |
| Shipping / payment methods | `GET /checkout/shipping-methods`, `/payment-methods` | No method selection; server default always applies. | `PAY-03` |
| Payment initialise | `POST /payments/orders/{orderNumber}/initialize` | Folded into place-order. | `PAY-04` |
| Seller order detail | `GET /sellers/seller/orders/{id}` | Seller grid uses the list payload. | `ORD-07` |

## 2. Where the frontend uses the backend incorrectly

| What the UI does | What the API actually provides | Impact | Ref |
|---|---|---|---|
| Reads `product.review_count`, `.reviews`, `.rating` | `review_summary.review_count`, `review_summary.overall_rating`, `latest_reviews` (never loaded) | **Reviews never render.** | `REV-01` |
| Sums `order.total` for seller earnings | `SellerOrderResource` exposes `seller_subtotal`, not `total` | **Seller earnings and order cards always ₦0.** | `ORD-01`, `SD-03` |
| Counts `products.length` after `per_page: 6` | `pagination.total` | Dashboard shows at most 6 products. | `SD-04` |
| Renders room chips from `product.locations` on the grid | List endpoint does not load `locations` | Chips silently disappear on the marketplace grid. | `MKT-01` |
| Carousels read `rating`, `reviewCount`, `salesCount` | Not in `ProductListResource` (it has `active_reviews_count`) | Home cards show no rating, review, or sold counts. | `MKT-02`, `MKT-03` |
| Binds `:discountPrice="product.previous_price"` | `price` and `discountPrice` are both the discounted value; original is `previous_price` | Works, but the naming invites the inverse bug. | `MKT-04` |
| Ranking mode (`top`/`trending`/`featured`) | Ranked endpoints accept no filters | Selecting a ranking silently drops category/room/price/attribute filters. | `MKT-05` |
| Seller status dropdown offers `pending`, `completed` | Enum is `processing|shipped|delivered|cancelled` | Rejected with 422; optimistic `v-model` leaves the rejected status on screen. | `ORD-02` |
| Buyer orders has a "Completed" tab | Overall status never becomes `completed` | Tab is permanently empty. | `ORD-03` |
| Cart subtotal recomputed client-side | Server returns `totals` | Divergence risk; violates the "server is authoritative" rule. | `CRT-06` |
| Checkout calls `calculate` then renders client totals | `CheckoutResource` holds the authoritative total | **Displayed total ≠ charged total.** | `PAY-02` |
| Guest cart transfer re-adds `product_id` only | Transfer should preserve variant identity | Variant items become base products at login. | `CRT-05` |
| `DELETE /api/cart/clear` | Route is `DELETE /api/cart` | Wrong path, currently unreferenced. | `CRT-07` |
| 2FA login treated as success | `requires_2fa` with no user | User is redirected to email verification with no code screen. | `A-01` |
| Signup ignores `verification_email_sent` | Backend reports whether mail was sent | Failed verification mail is invisible. | `A-07` |
| Orders list "total" on seller cards | See above | ₦0. | `ORD-01` |

## 3. Data the frontend fabricates

These are integrity issues, not layout issues: the UI presents invented values as
real data.

| What is shown | What it really is | Ref |
|---|---|---|
| Earnings KPIs (₦0.00 ×4) and empty transaction table | Hardcoded array; no API call; no backend earnings endpoint exists | `SD-02`, `SD-01` |
| Rating distribution (60/15/5/5/15%) | Hardcoded array identical for every product | `REV-02` |
| Notification dot | `hasNotifications = ref(true)` | `NOTIF-01` |
| "Completed" order tab | Status never written by the backend | `ORD-03` |
| Buyer dashboard KPIs | A failed order fetch is caught and replaced with `[]`, so four zeros look like a genuinely empty account | `BD-02` |

## 4. What the frontend needs from the backend

Ordered by how much product work is blocked on it.

| Need | Why | Ref |
|---|---|---|
| **Seller earnings / payout API** | No balance, payout, transaction, or withdrawal contract exists; the earnings page cannot become real without it. | `SD-01` |
| **`variants` in `ProductResource`** | Even with UI, no product response can carry variants, so variant selection and pricing are impossible. | `INV-03` |
| **Review data in the detail payload** | Either flatten `review_count`/`latest_reviews` or have the UI read `review_summary`; today reviews cannot render. | `REV-01`, `REV-06` |
| **`locations` on product list items** | The list contract omits rooms while the card and the decoupling doc expect them. | `MKT-01` |
| **Rating / review / sales counts on list items** | Carousel and grid cards already render these slots. | `MKT-02`, `MKT-08` |
| **Cart item availability fields populated** | `is_available`, `stock_status`, `max_quantity` exist in the resource but are never set. | `CRT-03` |
| **Stock/status validation on cart writes** | Carts can hold paused, draft, or out-of-stock items and quantities above stock. | `CRT-01`, `CRT-02` |
| **Required-attribute validation on publish** | Publishing currently checks only that *some* attribute row exists. | `PRD-02` |
| **Order list pagination + status filter** | Both lists return full history; UI filters client-side. | `ORD-04` |
| **Seller order total (or a decision to drop it)** | Seller cards and dashboard need a total that the resource provides. | `ORD-01` |
| **Notification routes under a user-scoped path** | `/sellers/notifications` implies seller-only though the data is user-wide. | `NOTIF-02` |
| **Real phone verification** | Only the literal code `123456` is accepted; nothing is sent. | `ONB-01` |
| **A KYC review state** | `kyc_verified_at` is set at upload, so "verified" means "uploaded something". | `ONB-04` |
| **Email delivery guarantees** | Verification/reset mail is queued by default; signup reports success regardless. | `NOTIF-03`, `A-07` |
| **Signup email validation** | `required|unique:users` has no `email` rule. | `A-06` |

## 5. What is broken in the backend

### Security and exposure

| Issue | Ref |
|---|---|
| Catalogue CRUD routes registered **without middleware** — anonymous create/update/delete of categories, locations, subcategories, attributes | `CAT-01` |
| Attribute schema (`/attributes/subcategory/{id}/attach`) rewritable by any authenticated user | `CAT-02` |
| KYC identity documents stored on the **public disk**, fetchable by URL | `ONB-03` |
| Debug routes public: `/verification-tokens*` (list and delete tokens), `/auth/test-socialite`, `/auth/test-google-config` | `A-05` |
| KYC request payload (including `id_number`) written to application logs | `ONB-05` |
| Phone verification accepts a hardcoded code | `ONB-01` |
| Signup logs the user in before verification with remember-me | `A-09` |

### Correctness

| Issue | Ref |
|---|---|
| Stock decremented and cart cleared **before** payment; abandoned payments hold stock with no expiry job | `PAY-01` |
| `inactive` accepted at creation and by no other endpoint (dead-end status) | `PRD-03` |
| Publish validates attribute *existence*, not required completeness | `PRD-02` |
| Stock adjustment has no bounds (can go negative) | `INV-06` |
| KYC accepts two documents and discards the second | `ONB-06` |
| Taxonomy image uploads and deletes use different disks than they claim | `CAT-03` |
| `GET /categories` and `/locations` unpaginated | `CAT-09` |
| Order lists unpaginated | `ORD-04` |
| `notifyLowStock` / `notifyOutOfStock` implemented but never called | `NOTIF-04` |
| `business_category` is free text, unlinked to the category catalogue | `ONB-14` |
| Phone numbers stored without format validation | `ONB-13` |
| `verified_purchase` hardcoded `true` on every review | `REV-05` |

## 6. Prioritised backlog

**P0 — security, before anything ships**

Status: items 1–5 are addressed on the backend branch `security/p0-hardening`
(2026-11-29). Item 6 is withdrawn — see the correction note in
`FEATURE-AUDIT.md`.

1. `CAT-01` remove write verbs from public `apiResources`; add `role:admin` routes.
2. `CAT-02` gate `attachToSubcategory` behind an admin role.
3. `ONB-03` move KYC to private storage and serve it through the authorised
   download route only.
4. `A-05` remove or gate the debug/token routes.
5. `ONB-05` stop logging KYC payloads.
6. ~~`REV-04` add a `ReviewPolicy` or use the ownership check.~~ Withdrawn: a
   `ReviewPolicy` is registered in `AuthServiceProvider`, so review deletion
   already worked. The branch only aligned `update` with it.

**P1 — money, stock, and account integrity**

7. `PAY-01` decide reservation semantics and add expiry/restock for unpaid orders.
8. `PAY-02` display the server-calculated total at checkout.
9. `ORD-01` / `SD-03` make seller totals real (resource field or UI change).
10. `CRT-01` / `CRT-02` validate status and stock on cart writes.
11. `PRD-02` validate required attributes before publish.
12. `A-01` implement the 2FA code screen (or disable 2FA server-side).
13. `A-06` / `A-07` validate signup email; surface `verification_email_sent`.
14. `NOTIF-03` send verification/reset mail inline (or document the worker
    requirement prominently).

**P2 — features the backend already has but the UI lacks**

15. `NOTIF-01` notifications panel with unread count.
16. `REV-03` review submission (and reply/flag/helpful).
17. `INV-01` inventory adjustment and out-of-stock views.
18. `INV-02` / `INV-03` variants: resource first, then UI.
19. `SD-05` move dashboard KPIs to `/products/my-stats`.
20. `A-02` account settings beyond theme.

**P3 — fabricated or incorrect UI**

21. `REV-01` / `REV-02` real review rendering and distribution.
22. `SD-02` earnings page: either real data or an explicit unavailable state.
23. `SD-04` product count from `pagination.total`.
24. `ORD-02` / `ORD-03` / `BD-03` valid status options; drop the `completed`
    fiction.
25. `MKT-01`–`MKT-05` list payload and ranking/filter behaviour.
26. `PRD-01` hide Resume for draft/denied products.
27. `BD-01` load the cart once for authenticated layouts so the dashboard count
    is real; `BD-02` show an error state instead of zeroed KPIs.

**P4 — hygiene**

28. Unused endpoints: `A-03`, `A-04`, `CAT-05`, `CAT-06`, `CAT-07`, `PAY-03`,
    `PAY-04`, `ORD-07`, `PRD-06`, `PRD-07`, `NOTIF-05`.
29. Naming/drift: `MKT-04`, `MKT-07`, `ORD-08`, `ONB-08`–`ONB-12`, `CRT-06`,
    `CRT-08`, `PAY-05`–`PAY-07`.
30. Design-system gaps: checkout, payment, buyer order detail, order
    confirmation pages still on legacy colour classes (`PAY-05`, `ORD-05`).
31. Demo/debug pages: `PGS-01` gate or remove `response-preview`.
