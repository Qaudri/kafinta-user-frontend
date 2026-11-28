import { describe, expect, it } from 'vitest'
import {
  productStatusLabel,
  productStatusSeverity,
  type StatusSeverity
} from '../../app/utils/productStatus'

describe('productStatusSeverity', () => {
  it('maps every known backend status to the confirmed severity', () => {
    const expected: Record<string, StatusSeverity> = {
      active: 'success',
      draft: 'secondary',
      paused: 'warning',
      denied: 'danger',
      out_of_stock: 'danger'
    }

    for (const [status, severity] of Object.entries(expected)) {
      expect(productStatusSeverity(status)).toBe(severity)
    }
  })

  it('falls back to a neutral badge for unknown statuses', () => {
    expect(productStatusSeverity('archived')).toBe('secondary')
  })

  it('falls back to a neutral badge for empty statuses', () => {
    expect(productStatusSeverity('')).toBe('secondary')
    expect(productStatusSeverity(null)).toBe('secondary')
    expect(productStatusSeverity(undefined)).toBe('secondary')
  })
})

describe('productStatusLabel', () => {
  it('uses sentence-case labels for known statuses', () => {
    expect(productStatusLabel('active')).toBe('Active')
    expect(productStatusLabel('out_of_stock')).toBe('Out of Stock')
  })

  it('preserves unknown statuses so they stay visible instead of hidden', () => {
    expect(productStatusLabel('archived')).toBe('archived')
  })

  it('never renders an empty label', () => {
    expect(productStatusLabel(null)).toBe('Unknown')
    expect(productStatusLabel('')).toBe('Unknown')
  })
})
