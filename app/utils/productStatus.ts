export type ProductStatus = 'active' | 'draft' | 'paused' | 'denied' | 'out_of_stock'

export type StatusSeverity =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'info'
  | 'warning'
  | 'danger'
  | 'contrast'

/**
 * Seller product status → badge severity.
 *
 * Confirmed against the backend on 2026-11-28: `ProductController` validates
 * `status` as `draft, active, paused, denied, out_of_stock` (routes
 * `products.my-products` and `products.update-status`).
 *
 * Keep the keys aligned with that validation. A status the API cannot return
 * does not belong here; a status the API can return without an entry would fall
 * back to a neutral badge.
 */
const PRODUCT_STATUS_SEVERITY: Record<string, StatusSeverity> = {
  active: 'success',
  draft: 'secondary',
  paused: 'warning',
  denied: 'danger',
  out_of_stock: 'danger'
}

const PRODUCT_STATUS_LABEL: Record<string, string> = {
  active: 'Active',
  draft: 'Draft',
  paused: 'Paused',
  denied: 'Denied',
  out_of_stock: 'Out of Stock'
}

/** Badge severity for a product status. Unknown/empty statuses fall back to neutral. */
export function productStatusSeverity(status?: string | null): StatusSeverity {
  if (!status) return 'secondary'
  return PRODUCT_STATUS_SEVERITY[status] ?? 'secondary'
}

/** Human label for a product status. Unknown statuses fall back to the raw value. */
export function productStatusLabel(status?: string | null): string {
  if (!status) return 'Unknown'
  return PRODUCT_STATUS_LABEL[status] ?? status
}
