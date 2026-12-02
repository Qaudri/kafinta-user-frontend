import { useCustomFetch } from '~/composables/useCustomFetch'

export interface InventorySummary {
  total_products: number
  products_in_stock: number
  products_out_of_stock: number
  total_variants: number
  variants_in_stock: number
  variants_out_of_stock: number
}

export interface StockProduct {
  id: number
  name: string
  stock_quantity: number
  manage_stock: boolean
  status?: string
  image?: string | null
  images?: Array<{ url?: string }>
}

export interface StockVariant {
  id: number
  name: string
  stock_quantity: number
  manage_stock: boolean
  product: Pick<StockProduct, 'id' | 'name'>
}

export interface StockPage<T> {
  items: T[]
  currentPage: number
  lastPage: number
  total: number
}

function assertSuccess(response: any, fallbackMessage: string) {
  if (response?.status !== 'success') {
    throw new Error(response?.message || fallbackMessage)
  }
  return response.data
}

export function useInventoryApi() {
  async function fetchSummary(): Promise<InventorySummary> {
    const data = assertSuccess(
      await useCustomFetch<any>('/api/inventory/summary'),
      'Unable to load inventory summary.'
    )
    if (!data || typeof data.total_products !== 'number') {
      throw new Error('The inventory summary response is invalid.')
    }
    return data
  }

  async function fetchLowStockProducts(page = 1): Promise<StockPage<StockProduct>> {
    const data = assertSuccess(
      await useCustomFetch<any>('/api/products/my-products', {
        params: { stock_status: 'low_stock', per_page: 100, page }
      }),
      'Unable to load low-stock products.'
    )
    if (!Array.isArray(data?.products)) {
      throw new Error('The low-stock products response is invalid.')
    }
    return {
      items: data.products,
      currentPage: Number(data.pagination?.current_page) || 1,
      lastPage: Number(data.pagination?.last_page) || 1,
      total: Number(data.pagination?.total) || data.products.length
    }
  }

  async function fetchProducts(page = 1): Promise<StockPage<StockProduct>> {
    const data = assertSuccess(
      await useCustomFetch<any>('/api/products/my-products', {
        params: { per_page: 100, page }
      }),
      'Unable to load products.'
    )
    if (!Array.isArray(data?.products)) {
      throw new Error('The products response is invalid.')
    }
    return {
      items: data.products,
      currentPage: Number(data.pagination?.current_page) || 1,
      lastPage: Number(data.pagination?.last_page) || 1,
      total: Number(data.pagination?.total) || data.products.length
    }
  }

  async function fetchOutOfStockProducts(): Promise<StockProduct[]> {
    const data = assertSuccess(
      await useCustomFetch<any>('/api/inventory/out-of-stock/products'),
      'Unable to load out-of-stock products.'
    )
    if (!Array.isArray(data)) {
      throw new Error('The out-of-stock products response is invalid.')
    }
    return data
  }

  async function fetchOutOfStockVariants(): Promise<StockVariant[]> {
    const data = assertSuccess(
      await useCustomFetch<any>('/api/inventory/out-of-stock/variants'),
      'Unable to load out-of-stock variants.'
    )
    if (!Array.isArray(data)) {
      throw new Error('The out-of-stock variants response is invalid.')
    }
    return data
  }

  async function adjustProductStock(productId: number, quantity: number, reason: string) {
    return assertSuccess(
      await useCustomFetch<any>(`/api/inventory/products/${productId}/adjust`, {
        method: 'POST',
        body: { quantity, reason }
      }),
      'Unable to adjust product stock.'
    )
  }

  async function adjustVariantStock(variantId: number, quantity: number, reason: string) {
    return assertSuccess(
      await useCustomFetch<any>(`/api/inventory/variants/${variantId}/adjust`, {
        method: 'POST',
        body: { quantity, reason }
      }),
      'Unable to adjust variant stock.'
    )
  }

  async function bulkAdjust(adjustments: Array<{ type: 'product' | 'variant'; id: number; quantity: number }>) {
    return assertSuccess(
      await useCustomFetch<any>('/api/inventory/bulk-adjust', {
        method: 'POST',
        body: { adjustments }
      }),
      'Unable to apply bulk stock adjustment.'
    )
  }

  return {
    fetchSummary,
    fetchProducts,
    fetchLowStockProducts,
    fetchOutOfStockProducts,
    fetchOutOfStockVariants,
    adjustProductStock,
    adjustVariantStock,
    bulkAdjust
  }
}
