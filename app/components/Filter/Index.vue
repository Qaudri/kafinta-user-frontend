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

      <div v-else-if="attributes && attributes.length > 0">
        <AccordionIndex :allowMultiple="true">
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

      <div v-else-if="error" role="alert" class="rounded-ui border border-status-danger/20 bg-status-danger/10 p-4 text-sm text-status-danger">
        {{ error }}
      </div>

      <div v-else class="rounded-ui border border-ui-border bg-surface p-5 text-center text-content">
        <div class="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-brand/10 text-brand">
          <UiIcon name="filter" size="md" />
        </div>
        <p class="font-medium">No filters available</p>
        <p class="mt-1 text-sm text-content-muted">This selection doesn’t have any filter options yet.</p>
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

// Get subcategory details
const subcategoryDetails = computed(() => selectedSubcategory.value)

// Attributes to render: prefer selected subcategory attributes, fallback to API-provided available_attributes
const attributes = computed(() => {
  if (selectedSubcategory.value && Array.isArray(selectedSubcategory.value.attributes) && selectedSubcategory.value.attributes.length) {
    return selectedSubcategory.value.attributes.filter(attribute => attribute.is_filterable === true)
  }
  return apiFilters.value && Array.isArray(apiFilters.value.available_attributes)
    ? apiFilters.value.available_attributes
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
}

function emitSelectedAttributes() {
  const result = {}

  Object.entries(selectedAttributes.value).forEach(([attributeId, value]) => {
    result[attributeId] = Array.isArray(value) ? [...value] : value
  })

  emit('filter-changed', { attributes: result })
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
