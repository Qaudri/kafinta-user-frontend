<template>
  <ModalsDrawer
    :openDialog="open"
    :footerButtons="false"
    :scrollable="true"
    @closeDrawer="$emit('close')"
  >
    <template #title>
      <span class="inline-flex items-center gap-2">
        <UiIcon name="filter" size="sm" />
        Filters
      </span>
    </template>
    <div class="flex-1 space-y-4 overflow-y-auto">
      <FormInput
        label="Search by name"
        icon="search"
        v-model:inputValue="filters.keyword"
        @keyup.enter="emitFilters"
        class="w-full mt-2"
      />
      <FormSelect
        label="Category"
        icon="layers"
        :options="categoryOptions"
        v-model:selectedOption="filters.category"
        @update:selectedOption="onCategoryChange"
        class="w-full"
      />
      <FormSelect
        label="Location"
        icon="map-pin"
        :options="locationOptions"
        v-model:selectedOption="filters.location"
        @update:selectedOption="onLocationChange"
        class="w-full"
      />
      <FormSelect
        label="Subcategory"
        icon="tag"
        :options="subcategoryOptions"
        v-model:selectedOption="filters.subcategory"
        :disabled="!filters.category"
        @update:selectedOption="emitFilters"
        class="w-full"
      />
      <FormSelect
        label="Status"
        icon="circle-check"
        :options="statusOptions"
        v-model:selectedOption="filters.status"
        @update:selectedOption="emitFilters"
        class="w-full"
      />
      <FormSelect
        label="Stock Status"
        icon="package"
        :options="stockStatusOptions"
        v-model:selectedOption="filters.stockStatus"
        @update:selectedOption="emitFilters"
        class="w-full"
      />
      <FormSelect
        label="Sort Direction"
        icon="arrow-up-down"
        :options="sortDirectionOptions"
        v-model:selectedOption="filters.sortDirection"
        @update:selectedOption="emitFilters"
        class="w-full"
      />
    </div>
    <div class="mt-4 flex flex-col gap-3 lg:flex-row">
      <UiButton variant="secondary" class="flex-1" @click="clearFilters">Clear Filters</UiButton>
      <UiButton variant="primary" class="flex-1" @click="emitFilters">Apply Filters</UiButton>
    </div>
  </ModalsDrawer>
</template>

<script setup>
import { reactive, watch } from 'vue'
import FormInput from '~/components/Form/Input.vue'
import FormSelect from '~/components/Form/Select.vue'
import ModalsDrawer from '~/components/Modals/Drawer.vue'
import UiButton from '~/components/Ui/Button.vue'
import UiIcon from '~/components/Ui/Icon.vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  categoryOptions: { type: Array, default: () => [] },
  locationOptions: { type: Array, default: () => [] },
  subcategoryOptions: { type: Array, default: () => [] },
  statusOptions: { type: Array, default: () => [] },
  stockStatusOptions: { type: Array, default: () => [] },
  sortDirectionOptions: { type: Array, default: () => [] },
  initialFilters: { type: Object, default: () => ({}) }
})

const emit = defineEmits(['filter-changed', 'close'])

const filters = reactive({
  keyword: props.initialFilters.keyword || '',
  category: props.initialFilters.category || '',
  location: props.initialFilters.location || '',
  subcategory: props.initialFilters.subcategory || '',
  status: props.initialFilters.status || '',
  stockStatus: props.initialFilters.stockStatus || '',
  sortDirection: props.initialFilters.sortDirection || ''
})

// Resync when the drawer is opened so the panel reflects the page's current
// filters (e.g. after Clear Filters or a route change) instead of stale edits.
watch(() => props.open, (isOpen) => {
  if (!isOpen) return
  const source = props.initialFilters || {}
  for (const key of Object.keys(filters)) {
    filters[key] = source[key] ?? ''
  }
})

function emitFilters() {
  // Only include filters with a non-empty value
  const filtered = {}
  for (const key in filters) {
    if (filters[key] !== '') {
      filtered[key] = filters[key]
    }
  }
  emit('filter-changed', filtered)
  emit('close') // Close the sidebar after applying
}

function onCategoryChange() {
  filters.subcategory = ''
  emitFilters()
}
function onLocationChange() {
  emitFilters()
}

function clearFilters() {
  filters.keyword = ''
  filters.category = ''
  filters.location = ''
  filters.subcategory = ''
  filters.status = ''
  filters.stockStatus = ''
  filters.sortDirection = ''
  emit('filter-changed', {})
  emit('close') // Close the sidebar after clearing
}
</script>
