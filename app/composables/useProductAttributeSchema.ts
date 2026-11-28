import { useCustomFetch } from '~/composables/useCustomFetch'

export interface ProductAttributeSchema {
  id: number
  value_type?: 'options' | 'number' | 'text'
  is_required?: boolean
}

interface ProductAttributeValue {
  id: number
  value?: {
    id?: number | null
    custom_value?: string | null
  } | null
}

interface AttributeSchemaResponse {
  data?: ProductAttributeSchema[] | { attributes?: ProductAttributeSchema[] }
}

export async function fetchProductAttributeSchema(subcategoryId: number) {
  const response = await useCustomFetch<AttributeSchemaResponse>(
    `/api/attributes/subcategory/${subcategoryId}`
  )
  const data = response.data
  const attributes = Array.isArray(data) ? data : data?.attributes

  if (!Array.isArray(attributes)) {
    throw new Error(`Invalid attribute schema response for subcategory ${subcategoryId}.`)
  }

  return attributes
}

export function getProductAttributeValues(attributes: ProductAttributeValue[] | null | undefined) {
  return Object.fromEntries(
    (attributes || []).map(attribute => [
      String(attribute.id),
      attribute.value?.custom_value ?? attribute.value?.id ?? ''
    ])
  )
}

export function hasRequiredAttributeValues(
  schema: ProductAttributeSchema[],
  values: Record<string, unknown>
) {
  return schema.every((attribute) => {
    if (attribute.is_required !== true) return true

    const value = values[String(attribute.id)]
    if (value === undefined || value === null) return false

    const normalized = String(value).trim()
    if (!normalized) return false

    return attribute.value_type !== 'number' || Number.isFinite(Number(normalized))
  })
}
