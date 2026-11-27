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
              <div class="flex flex-wrap gap-2 py-2">
                <button
                  v-for="value in attribute.values"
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
const selectedAttributes = ref(new Map())

// Get subcategory details
const subcategoryDetails = computed(() => selectedSubcategory.value)

// Attributes to render: prefer selected subcategory attributes, fallback to API-provided available_attributes
const attributes = computed(() => {
  if (selectedSubcategory.value && Array.isArray(selectedSubcategory.value.attributes) && selectedSubcategory.value.attributes.length) {
    return selectedSubcategory.value.attributes
  }
  if (apiFilters.value && Array.isArray(apiFilters.value.available_attributes) && apiFilters.value.available_attributes.length) {
    return apiFilters.value.available_attributes
  }
  return []
})

// Check if an attribute value is selected
function isAttributeValueSelected(attributeId, valueId) {
  if (!selectedAttributes.value.has(attributeId)) return false
  const selectedValue = selectedAttributes.value.get(attributeId)
  return selectedValue.id === valueId
}

// Toggle attribute value selection
function toggleAttributeValue(attributeId, valueId, valueName) {
  // If the value is already selected, deselect it
  if (selectedAttributes.value.has(attributeId) &&
      selectedAttributes.value.get(attributeId).id === valueId) {
    selectedAttributes.value.delete(attributeId)
  } else {
    // Otherwise, set this value as the only selected value for this attribute
    selectedAttributes.value.set(attributeId, { id: valueId, name: valueName })
  }

  // Emit selected attributes
  emitSelectedAttributes()
}

function getSelectedAttributesFromRoute() {
  const map = new Map()
  if (!route.query) return map

  Object.entries(route.query).forEach(([key, value]) => {
    if (typeof key !== 'string' || !key.startsWith('attributes[') || typeof value !== 'string') {
      return
    }

    const attributeName = key.replace(/^attributes\[(.*)\]$/, '$1')
    const attribute = attributes.value?.find(item => item.name === attributeName)
    if (!attribute) return

    const matchingValue = attribute.values.find(option => String(option.id) === String(value))
    if (matchingValue) {
      map.set(attribute.id, { id: matchingValue.id, name: matchingValue.name })
    }
  })

  return map
}

function syncSelectedAttributes() {
  selectedAttributes.value = getSelectedAttributesFromRoute()
}

// Emit selected attributes as an object
function emitSelectedAttributes() {
  const result = {}

  selectedAttributes.value.forEach((selectedValue, attributeId) => {
    const attribute = attributes.value?.find(attr => attr.id === attributeId)
    if (attribute) {
      result[attribute.name] = String(selectedValue.id)
    }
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
