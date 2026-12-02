import { useCustomFetch } from '~/composables/useCustomFetch'
import { useAppToast } from '~/utils/toastify'
import { normalizeCheckoutSummary, type CheckoutSummary } from '~/utils/checkout'

export interface ShippingAddress {
  shipping_name: string
  shipping_address: string
  shipping_city: string
  shipping_state: string
  shipping_postal_code: string
  shipping_country: string
  shipping_phone: string
  notes?: string
}

export interface Order {
  id: number | string
  order_number?: string
  status: string
  total?: number | string
  subtotal?: number | string
  created_at?: string
  paid_at?: string | null
  is_paid?: boolean
  items?: any[]
  payment?: {
    reference?: string
    status?: string
    paid_at?: string | null
    authorization_url?: string
  }
  [key: string]: any
}

function unwrapData<T>(response: any): T {
  return (response?.data?.data ?? response?.data ?? response) as T
}

function unwrapOrdersList<T>(response: any): T[] {
  const data = unwrapData<any>(response)

  if (Array.isArray(data)) {
    return data
  }

  if (data && Array.isArray(data.orders)) {
    return data.orders
  }

  throw new Error(data?.message || 'Unable to load orders.')
}

export function useOrdersApi() {
  const toast = useAppToast()

  async function calculateCheckout(payload: ShippingAddress): Promise<CheckoutSummary> {
    const response = await useCustomFetch<any>('/api/checkout/calculate', {
      method: 'POST',
      body: payload
    })

    if (response?.status !== 'success') {
      throw new Error(response?.message || 'Unable to calculate checkout totals.')
    }

    return normalizeCheckoutSummary(response)
  }

  async function placeOrder(payload: ShippingAddress) {
    return useCustomFetch<any>('/api/checkout/place-order', {
      method: 'POST',
      body: payload
    })
  }

  async function getOrders(): Promise<Order[]> {
    const response = await useCustomFetch<any>('/api/orders', { method: 'GET' })
    return unwrapOrdersList<Order>(response)
  }

  async function getSellerOrders(): Promise<Order[]> {
    const response = await useCustomFetch<any>('/api/sellers/seller/orders', { method: 'GET' })
    return unwrapOrdersList<Order>(response)
  }

  async function getOrder(orderNumber: string): Promise<Order> {
    const response = await useCustomFetch<any>(`/api/orders/${encodeURIComponent(orderNumber)}`, { method: 'GET' })
    return unwrapData<Order>(response)
  }

  async function verifyPayment(reference: string) {
    const response = await useCustomFetch<any>(`/api/payments/verify?reference=${encodeURIComponent(reference)}`, {
      method: 'GET'
    })
    return unwrapData<any>(response)
  }

  async function cancelOrder(orderNumber: string) {
    const response = await useCustomFetch<any>(`/api/orders/${encodeURIComponent(orderNumber)}/cancel`, {
      method: 'POST'
    })
    toast.success(response?.message || 'Order cancelled')
    return response
  }

  async function updateSellerOrderStatus(orderId: string | number, status: string) {
    return useCustomFetch<any>(`/api/sellers/seller/orders/${orderId}/status`, {
      method: 'PUT',
      body: { status }
    })
  }

  return {
    calculateCheckout,
    placeOrder,
    getOrders,
    getSellerOrders,
    getOrder,
    verifyPayment,
    cancelOrder,
    updateSellerOrderStatus
  }
}
