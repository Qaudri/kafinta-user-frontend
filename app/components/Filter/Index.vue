<template>
  <aside class="w-full">
    <h2 class="mb-4 hidden text-lg font-semibold text-content lg:block">Filters</h2>
    <div class="space-y-4 pb-20">
      <div v-if="props.loading || isProductsLoading" class="space-y-4" aria-label="Loading filters">
        <UiSkeleton height="32px" />
        <UiSkeleton height="15rem" />
        <UiSkeleton height="32px" />
        <UiSkeleton height="15rem" />
      </div>

      <div v-else-if="productsError" role="alert" class="rounded-ui border border-status-danger/20 bg-status-danger/10 p-4 text-sm text-status-danger">
        {{ productsError?.message || productsError }}
      </div>

      <div v-else class="space-y-5">
        <fieldset v-if="priceBounds" class="border-b border-ui-border pb-4">
          <legend class="mb-3 font-medium text-content">Price range</legend>
          <div class="flex justify-between gap-2 text-xs font-medium text-content">
            <span>₦{{ formatPrice(getPriceValue('min')) }}</span>
            <span>₦{{ formatPrice(getPriceValue('max')) }}</span>
          </div>
          <div class="price-range mt-2" role="group" aria-label="Price range">
            <div class="price-range__track"></div>
            <div class="price-range__selected" :style="priceRangeFillStyle"></div>
            <input
              type="range"
              :min="priceBounds.min"
              :max="getPriceValue('max')"
              step="0.01"
              :value="getPriceValue('min')"
              :aria-valuetext="`Minimum price ₦${formatPrice(getPriceValue('min'))}`"
              aria-label="Minimum price"
              @change="updatePriceRange('min', $event.target.value)"
              class="price-range__input price-range__input--min"
            />
            <input
              type="range"
              :min="getPriceValue('min')"
              :max="priceBounds.max"
              step="0.01"
              :value="getPriceValue('max')"
              :aria-valuetext="`Maximum price ₦${formatPrice(getPriceValue('max'))}`"
              aria-label="Maximum price"
              @change="updatePriceRange('max', $event.target.value)"
              class="price-range__input price-range__input--max"
            />
          </div>
        </fieldset>

        <fieldset v-if="availableLocations.length" class="border-b border-ui-border pb-4">
          <legend class="mb-3 font-medium text-content">Location</legend>
          <div class="flex flex-wrap gap-2 py-2">
            <button
              v-for="location in availableLocations"
              :key="location.id"
              type="button"
              :aria-pressed="isLocationSelected(location.id)"
              @click="toggleLocation(location.id)"
              :class="[
                'max-w-full break-words rounded-ui border px-3 py-2 text-left text-sm font-medium transition-colors duration-ui focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                isLocationSelected(location.id)
                  ? 'border-brand bg-brand text-brand-foreground'
                  : 'border-ui-border bg-surface text-content hover:border-brand hover:text-brand'
              ]"
            >
              <span>{{ location.name }}</span>
            </button>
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
const { selectedSubcategory } = storeToRefs(filtersStore)
const productsApi = useProductsApi()
const { filters: apiFilters, isLoading: isProductsLoading, error: productsError } = productsApi

const props = defineProps({
  loading: {
    type: Boolean,
    default: false
  }
})

// Selected attribute values - Map of attributeId -> { id, name }
const selectedAttributes = ref({})
const priceRange = ref({ min: '', max: '' })
const selectedLocationIds = ref([])

// Get subcategory details
const subcategoryDetails = computed(() => selectedSubcategory.value)
const priceBounds = computed(() => {
  const range = apiFilters.value?.price_range
  const min = Number(range?.min)
  const max = Number(range?.max)
  return Number.isFinite(min) && Number.isFinite(max) && max >= min
    ? { min, max }
    : null
})
const priceRangeFillStyle = computed(() => {
  if (!priceBounds.value) return {}
  const span = priceBounds.value.max - priceBounds.value.min
  const minPercent = span
    ? ((getPriceValue('min') - priceBounds.value.min) / span) * 100
    : 0
  const maxPercent = span
    ? ((getPriceValue('max') - priceBounds.value.min) / span) * 100
    : 100
  return {
    left: `${minPercent}%`,
    width: `${Math.max(0, maxPercent - minPercent)}%`
  }
})
const availableLocations = computed(() => {
  const locations = apiFilters.value?.available_locations
  return Array.isArray(locations)
    ? locations.filter(location => location && location.id !== undefined && typeof location.name === 'string')
    : []
})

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
  if (!priceBounds.value) return

  const nextValue = Math.min(priceBounds.value.max, Math.max(priceBounds.value.min, Number(value)))
  if (!Number.isFinite(nextValue)) return

  if (bound === 'min') {
    priceRange.value.min = String(Math.min(nextValue, getPriceValue('max')))
  } else {
    priceRange.value.max = String(Math.max(nextValue, getPriceValue('min')))
  }
  emitSelectedAttributes()
}

function getPriceValue(bound) {
  if (!priceBounds.value) return 0
  const selected = Number(priceRange.value[bound])
  if (priceRange.value[bound] !== '' && Number.isFinite(selected)) {
    return Math.min(priceBounds.value.max, Math.max(priceBounds.value.min, selected))
  }
  return bound === 'min' ? priceBounds.value.min : priceBounds.value.max
}

function formatPrice(value) {
  return new Intl.NumberFormat('en-NG', { maximumFractionDigits: 2 }).format(Number(value) || 0)
}

function getLocationIdsFromRoute() {
  const rawIds = route.query['location_id[]'] ?? route.query.location_id
  const ids = Array.isArray(rawIds) ? rawIds : rawIds ? [rawIds] : []
  if (ids.length) return ids.filter(id => typeof id === 'string')

  const locationSlug = typeof route.query.location === 'string' ? route.query.location : ''
  const location = filtersStore.locations.find(item => item.slug === locationSlug)
  return location ? [String(location.id)] : []
}

function isLocationSelected(locationId) {
  return selectedLocationIds.value.includes(String(locationId))
}

function toggleLocation(locationId) {
  const value = String(locationId)
  selectedLocationIds.value = isLocationSelected(value)
    ? selectedLocationIds.value.filter(id => id !== value)
    : [...selectedLocationIds.value, value]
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
  selectedLocationIds.value = getLocationIdsFromRoute()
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
    location_id: selectedLocationIds.value.length > 1
      ? [...selectedLocationIds.value]
      : selectedLocationIds.value[0] || '',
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

<style scoped>
.price-range {
  position: relative;
  height: 1.5rem;
}

.price-range__track,
.price-range__selected {
  position: absolute;
  top: 50%;
  height: 0.25rem;
  transform: translateY(-50%);
  border-radius: 9999px;
}

.price-range__track {
  right: 0;
  left: 0;
  background: rgb(var(--color-ui-border));
}

.price-range__selected {
  background: rgb(var(--color-brand));
}

.price-range__input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 1.5rem;
  margin: 0;
  appearance: none;
  background: transparent;
  pointer-events: none;
}

.price-range__input::-webkit-slider-runnable-track {
  height: 0.25rem;
  background: transparent;
}

.price-range__input::-moz-range-track {
  height: 0.25rem;
  background: transparent;
}

.price-range__input::-webkit-slider-thumb {
  width: 1rem;
  height: 1rem;
  margin-top: -0.375rem;
  appearance: none;
  border: 2px solid white;
  border-radius: 9999px;
  background: rgb(var(--color-brand));
  box-shadow: 0 0 0 1px rgb(var(--color-brand));
  pointer-events: auto;
}

.price-range__input::-moz-range-thumb {
  width: 0.75rem;
  height: 0.75rem;
  border: 2px solid white;
  border-radius: 9999px;
  background: rgb(var(--color-brand));
  box-shadow: 0 0 0 1px rgb(var(--color-brand));
  pointer-events: auto;
}

.price-range__input:focus-visible::-webkit-slider-thumb {
  box-shadow: 0 0 0 4px rgb(var(--color-brand) / 0.25), 0 0 0 1px rgb(var(--color-brand));
}

.price-range__input:focus-visible::-moz-range-thumb {
  box-shadow: 0 0 0 4px rgb(var(--color-brand) / 0.25), 0 0 0 1px rgb(var(--color-brand));
}

.price-range__input--min {
  z-index: 2;
}

.price-range__input--max {
  z-index: 3;
}
</style>
