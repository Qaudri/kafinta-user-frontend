import { describe, expect, it } from 'vitest'
import { findGuestCartItemIndex } from '../../app/composables/useGuestCart'

describe('findGuestCartItemIndex', () => {
  const items = [
    { id: 'guest_42_1_100', product_id: 42 },
    { id: 'guest_42_2_200', product_id: 42 },
    { id: 'guest_99_base_300', product_id: 99 }
  ]

  it('matches the exact variant line by guest item id instead of colliding on product_id', () => {
    expect(findGuestCartItemIndex(items, 'guest_42_2_200')).toBe(1)
    expect(findGuestCartItemIndex(items, 'guest_42_1_100')).toBe(0)
  })

  it('falls back to product_id when a numeric product id is passed', () => {
    expect(findGuestCartItemIndex(items, 99)).toBe(2)
  })

  it('returns -1 when no item matches', () => {
    expect(findGuestCartItemIndex(items, 'missing')).toBe(-1)
    expect(findGuestCartItemIndex(items, 12345)).toBe(-1)
  })
})
