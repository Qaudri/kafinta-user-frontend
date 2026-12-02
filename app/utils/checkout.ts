export interface CheckoutSummary {
  subtotal: number
  tax: number
  shipping: number
  total: number
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function unwrapCheckoutData(response: unknown): Record<string, unknown> {
  let payload: unknown = response

  for (let depth = 0; depth < 2; depth += 1) {
    if (!isRecord(payload) || !isRecord(payload.data)) break
    payload = payload.data
  }

  if (!isRecord(payload)) {
    throw new Error('Checkout totals response is invalid.')
  }

  return payload
}

function readAmount(payload: Record<string, unknown>, key: keyof CheckoutSummary): number {
  const value = payload[key]
  const amount = typeof value === 'string' && value.trim() !== '' ? Number(value) : value

  if (typeof amount !== 'number' || !Number.isFinite(amount)) {
    throw new Error(`Checkout totals response is missing a valid ${key}.`)
  }

  return amount
}

export function normalizeCheckoutSummary(response: unknown): CheckoutSummary {
  const payload = unwrapCheckoutData(response)

  return {
    subtotal: readAmount(payload, 'subtotal'),
    tax: readAmount(payload, 'tax'),
    shipping: readAmount(payload, 'shipping'),
    total: readAmount(payload, 'total')
  }
}
