<template>
  <aside class="w-full lg:border-r lg:border-ui-border lg:pr-5">
    <h2 class="mb-4 hidden text-lg font-semibold text-content lg:block">Filters</h2>
    <div class="space-y-4 pb-20">
      <div v-if="isLoading" class="space-y-4" aria-label="Loading filters">
        <UiSkeleton height="32px" />
        <UiSkeleton height="15rem" />
        <UiSkeleton height="32px" />
        <UiSkeleton height="15rem" />
      </div>

      <div v-else-if="error" role="alert" class="rounded-ui border border-status-danger/20 bg-status-danger/10 p-4 text-sm text-status-danger">
        {{ error }}
      </div>

      <div v-else class="space-y-5">
        <fieldset class="border-b border-ui-border pb-4">
          <legend class="mb-3 font-medium text-content">Price</legend>
          <div class="grid grid-cols-2 gap-3">
            <label class="text-xs text-content-muted">
              Minimum
              <input
                type="number"
                min="0"
                step="any"
                :value="priceRange.min"
                @change="updatePriceRange('min', $event.target.value)"
                class="mt-1 min-h-10 w-full rounded-ui border border-ui-border bg-surface px-3 text-sm text-content focus:border-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
              />
            </label>
            <label class="text-xs text-content-muted">
              Maximum
              <input
                type="number"
                min="0"
                step="any"
                :value="priceRange.max"
                @change="updatePriceRange('max', $event.target.value)"
                class="mt-1 min-h-10 w-full rounded-ui border border-ui-border bg-surface px-3 text-sm text-content focus:border-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
              />
            </label>
          </div>
        </fieldset>

        <AccordionIndex v-if="attributes.length" :allowMultiple="true">
          <AccordionItem
            v-for="attribute in attributes"
            :key="attribute.id"
            :active="true"
            container_class="mb-2 border-b border-ui-border pb-2"
          >
            <template #accordion-trigger>
              <span class="py-2 font-medium text-content">{{ attribute.name }}</span>
            </template>
            <template #accordion-content>
              <div v-if="attribute.value_type === 'number'" class="grid grid-cols-2 gap-3 py-2">
                <label class="text-xs text-content-muted">
                  Minimum
                  <input
                    type="number"
                    step="any"
                    :value="getRangeValue(attribute.id, 'min')"
                    @change="updateRange(attribute.id, 'min', $event.target.value)"
                    class="mt-1 min-h-10 w-full rounded-ui border border-ui-border bg-surface px-3 text-sm text-content focus:border-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
                  />
                </label>
                <label class="text-xs text-content-muted">
                  Maximum
                  <input
                    type="number"
                    step="any"
                    :value="getRangeValue(attribute.id, 'max')"
                    @change="updateRange(attribute.id, 'max', $event.target.value)"
                    class="mt-1 min-h-10 w-full rounded-ui border border-ui-border bg-surface px-3 text-sm text-content focus:border-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
                  />
                </label>
              </div>
              <label v-else-if="attribute.value_type === 'text'" class="block py-2 text-xs text-content-muted">
                Contains
                <input
                  type="text"
                  :value="getTextValue(attribute.id)"
                  @change="updateText(attribute.id, $event.target.value)"
                  class="mt-1 min-h-10 w-full rounded-ui border border-ui-border bg-surface px-3 text-sm text-content focus:border-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
                />
              </label>
              <div v-else class="flex flex-wrap gap-2 py-2">
                <button
                  v-for="value in attribute.values || []"
                  :key="value.id"
                  type="button"
                  :aria-pressed="isAttributeValueSelected(attribute.id, value.id)"
                  @click="toggleAttributeValue(attribute.id, value.id, value.name)"
                  :class="[
                    'rounded-ui border px-3 py-2 text-sm font-medium transition-colors duration-ui focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                    isAttributeValueSelected(attribute.id, value.id)
                      ? 'border-brand bg-brand text-brand-foreground'
                      : 'border-ui-border bg-surface text-content hover:border-brand hover:text-brand'
                  ]"
                >
                  {{ value.name }}
                </button>
              </div>
            </template>
          </AccordionItem>
        </AccordionIndex>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useFiltersStore } from '~/stores/filters'
import { storeToRefs } from 'pinia'
import AccordionIndex from '~/components/Accordion/Index.vue'
import AccordionItem from '~/components/Accordion/Item.vue'
import { useProductsApi } from '~/composables/useProductsApi'

const route = useRoute()
const filtersStore = useFiltersStore()
const { selectedSubcategory, isLoading, error } = storeToRefs(filtersStore)
const productsApi = useProductsApi()
const { filters: apiFilters } = productsApi

// Selected attribute values - Map of attributeId -> { id, name }
const selectedAttributes = ref({})
const priceRange = ref({ min: '', max: '' })

// Get subcategory details
const subcategoryDetails = computed(() => selectedSubcategory.value)

// API filters are scoped to the current product query; subcategory details are the fallback.
const attributes = computed(() => {
  const availableAttributes = apiFilters.value?.available_attributes
  if (Array.isArray(availableAttributes) && availableAttributes.length) {
    return availableAttributes.filter(attribute => attribute.is_filterable === true)
  }
  return Array.isArray(selectedSubcategory.value?.attributes)
    ? selectedSubcategory.value.attributes.filter(attribute => attribute.is_filterable === true)
    : []
})

function isAttributeValueSelected(attributeId, valueId) {
  const selected = selectedAttributes.value[attributeId]
  return Array.isArray(selected) && selected.includes(String(valueId))
}

function toggleAttributeValue(attributeId, valueId) {
  const selected = Array.isArray(selectedAttributes.value[attributeId])
    ? [...selectedAttributes.value[attributeId]]
    : []
  const value = String(valueId)
  const index = selected.indexOf(value)
  if (index >= 0) {
    selected.splice(index, 1)
  } else {
    selected.push(value)
  }
  if (selected.length) selectedAttributes.value[attributeId] = selected
  else delete selectedAttributes.value[attributeId]
  emitSelectedAttributes()
}

function getRangeValue(attributeId, bound) {
  return selectedAttributes.value[attributeId]?.[bound] || ''
}

function updateRange(attributeId, bound, value) {
  const range = { ...(selectedAttributes.value[attributeId] || {}) }
  if (value) range[bound] = value
  else delete range[bound]
  if (Object.keys(range).length) selectedAttributes.value[attributeId] = range
  else delete selectedAttributes.value[attributeId]
  emitSelectedAttributes()
}

function getTextValue(attributeId) {
  const selected = selectedAttributes.value[attributeId]
  return typeof selected === 'string' ? selected : ''
}

function updateText(attributeId, value) {
  if (value) selectedAttributes.value[attributeId] = value
  else delete selectedAttributes.value[attributeId]
  emitSelectedAttributes()
}

function updatePriceRange(bound, value) {
  priceRange.value[bound] = value
  emitSelectedAttributes()
}

function getSelectedAttributesFromRoute() {
  const selected = {}
  if (!route.query) return selected

  Object.entries(route.query).forEach(([key, value]) => {
    if (typeof key !== 'string' || !key.startsWith('attributes[')) return
    const optionMatch = key.match(/^attributes\[([^\]]+)\](?:\[\])?$/)
    const rangeMatch = key.match(/^attributes\[([^\]]+)\]\[(min|max)\]$/)
    const identifier = optionMatch?.[1] || rangeMatch?.[1]
    if (!identifier) return

    const attribute = attributes.value.find(item =>
      String(item.id) === identifier || item.name === identifier
    )
    if (!attribute) return

    if (rangeMatch) {
      const current = selected[attribute.id] || {}
      const rangeValue = Array.isArray(value) ? value[0] : value
      if (typeof rangeValue === 'string' && rangeValue) {
        selected[attribute.id] = { ...current, [rangeMatch[2]]: rangeValue }
      }
    } else if (optionMatch) {
      const values = Array.isArray(value) ? value : [value]
      const normalizedValues = values.filter(item => typeof item === 'string')
      if (normalizedValues.length) {
        const isOptionsAttribute = attribute.value_type === 'options' ||
          (!attribute.value_type && Array.isArray(attribute.values) && attribute.values.length > 0)
        if (isOptionsAttribute) {
          selected[attribute.id] = normalizedValues
        } else {
          selected[attribute.id] = normalizedValues[0]
        }
      }
    }
  })

  return selected
}

function syncSelectedAttributes() {
  selectedAttributes.value = getSelectedAttributesFromRoute()
  priceRange.value = {
    min: typeof route.query.min_price === 'string' ? route.query.min_price : '',
    max: typeof route.query.max_price === 'string' ? route.query.max_price : ''
  }
}

function emitSelectedAttributes() {
  const result = {}

  Object.entries(selectedAttributes.value).forEach(([attributeId, value]) => {
    result[attributeId] = Array.isArray(value) ? [...value] : value
  })

  emit('filter-changed', {
    query: typeof route.query.query === 'string' ? route.query.query : '',
    min_price: priceRange.value.min,
    max_price: priceRange.value.max,
    attributes: result
  })
}

// Define emits
const emit = defineEmits(['filter-changed'])

watch([subcategoryDetails, attributes], () => {
  syncSelectedAttributes()
}, { immediate: true })

watch(
  () => route.query,
  () => {
    syncSelectedAttributes()
  },
  { deep: true }
)
</script>
