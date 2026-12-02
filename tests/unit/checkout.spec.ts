import { describe, expect, it } from 'vitest'
import { normalizeCheckoutSummary } from '../../app/utils/checkout'

describe('normalizeCheckoutSummary', () => {
  it('reads numeric totals from the nested API resource response', () => {
    expect(normalizeCheckoutSummary({
      status: 'success',
      data: {
        data: {
          subtotal: '1250.50',
          tax: 0,
          shipping: '500',
          total: '1750.50'
        }
      }
    })).toEqual({
      subtotal: 1250.5,
      tax: 0,
      shipping: 500,
      total: 1750.5
    })
  })

  it('rejects missing or non-finite server totals instead of showing a client fallback', () => {
    expect(() => normalizeCheckoutSummary({
      data: { subtotal: 1200, tax: 0, shipping: 500 }
    })).toThrow('Checkout totals response is missing a valid total.')

    expect(() => normalizeCheckoutSummary({
      data: { subtotal: 'NaN', tax: 0, shipping: 500, total: 1700 }
    })).toThrow('Checkout totals response is missing a valid subtotal.')
  })
})
