import { computed } from 'vue'

export interface GuestCartItem {
  id: string // Unique identifier for guest cart item
  product_id: number
  variant_id?: number
  product: {
    id: number
    name: string
    price: number
    slug: string
    images?: Array<{ path: string; url: string }>
  }
  quantity: number
  subtotal: number
}

const GUEST_CART_STORAGE_KEY = 'kafinta_guest_cart'

export function findGuestCartItemIndex(
  items: Pick<GuestCartItem, 'id' | 'product_id'>[],
  itemKey: number | string
): number {
  const byId = items.findIndex(i => i.id === String(itemKey))
  if (byId !== -1) return byId
  return items.findIndex(i => i.product_id === Number(itemKey))
}

export function useGuestCart() {
  const items = useState<GuestCartItem[]>(`kafinta_guest_cart_items`, () => [])

  /**
   * Load cart from localStorage
   */
  function loadCart() {
    if (process.client) {
      const stored = localStorage.getItem(GUEST_CART_STORAGE_KEY)
      if (stored) {
        try {
          const parsed = JSON.parse(stored)
          items.value = Array.isArray(parsed) ? parsed : []
        } catch (e) {
          console.error('Failed to parse guest cart from localStorage:', e)
          items.value = []
        }
      } else {
        items.value = []
      }
    }
  }

  /**
   * Save cart to localStorage
   */
  function saveCart() {
    if (process.client) {
      localStorage.setItem(GUEST_CART_STORAGE_KEY, JSON.stringify(items.value))
    }
  }

  /**
   * Add item to guest cart
   */
  function addItem(product: any, quantity: number = 1, variantId?: number) {
    const existingItem = items.value.find(
      i => i.product_id === product.id && (i.variant_id ?? null) === (variantId ?? null)
    )

    if (existingItem) {
      existingItem.quantity += quantity
      existingItem.subtotal = existingItem.quantity * existingItem.product.price
    } else {
      const id = `guest_${product.id}_${variantId ?? 'base'}_${Date.now()}`
      items.value.push({
        id,
        product_id: product.id,
        ...(variantId ? { variant_id: variantId } : {}),
        product: {
          id: product.id,
          name: product.name,
          price: product.price,
          slug: product.slug,
          images: product.images
        },
        quantity,
        subtotal: quantity * product.price
      })
    }

    saveCart()
  }

  /**
   * Remove item from guest cart
   */
  function removeItem(itemKey: number | string) {
    const index = findGuestCartItemIndex(items.value, itemKey)
    if (index !== -1) {
      items.value.splice(index, 1)
      saveCart()
    }
  }

  /**
   * Update item quantity
   */
  function updateQuantity(itemKey: number | string, quantity: number) {
    const index = findGuestCartItemIndex(items.value, itemKey)
    const item = index !== -1 ? items.value[index] : undefined
    if (item) {
      item.quantity = quantity
      item.subtotal = quantity * item.product.price
      saveCart()
    }
  }

  /**
   * Clear entire cart
   */
  function clearCart() {
    items.value = []
    if (process.client) {
      localStorage.removeItem(GUEST_CART_STORAGE_KEY)
    }
  }

  /**
   * Get cart totals
   */
  const totalItems = computed(() => {
    return items.value.reduce((sum, item) => sum + item.quantity, 0)
  })

  const subtotal = computed(() => {
    return items.value.reduce((sum, item) => sum + item.subtotal, 0)
  })

  const isEmpty = computed(() => items.value.length === 0)

  return {
    items,
    totalItems,
    subtotal,
    isEmpty,
    loadCart,
    saveCart,
    addItem,
    removeItem,
    updateQuantity,
    clearCart
  }
}

