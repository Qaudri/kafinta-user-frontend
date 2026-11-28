<template>
  <LayoutsMarketplace>
    <Container :addTopBottomPadding="false" class="pb-16 py-8 sm:py-10">
      <header class="flex flex-wrap items-center justify-between gap-4">
        <div class="min-w-0">
          <h1 class="text-2xl font-semibold tracking-tight text-content sm:text-3xl">{{ selectionMessage }}</h1>
          <UiBreadcrumbs class="mt-2" :model="breadcrumbItems" />
        </div>
        <UiButton variant="outline" @click="productFilters.changeLocation">
          <span class="inline-flex items-center gap-2">
            <UiIcon name="map-pin" size="sm" />
            Change room
          </span>
        </UiButton>
      </header>

      <ul class="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <li v-if="isLoading" v-for="n in 12" :key="n">
          <UiCards skeleton />
        </li>
        <li v-else-if="error" class="col-span-full">
          <UiResponse
            status="error"
            title="Categories unavailable"
            :description="error"
            action-label="Try again"
            @action="retryFetchCategories"
          />
        </li>
        <li v-else-if="!categories.length" class="col-span-full">
          <div class="rounded-ui border border-ui-border bg-surface px-6 py-10 text-center">
            <h2 class="text-lg font-semibold text-content">No categories available</h2>
            <p class="mt-2 text-sm text-content-muted">Check back later for new categories.</p>
          </div>
        </li>
        <li v-else v-for="category in categories" :key="category.id">
          <UiCards @clicked="selectCategory(category)" :title="category.name" :src="category.image_path" class="w-full" />
        </li>
      </ul>
    </Container>
  </LayoutsMarketplace>
</template>
<script setup>
useHead({
  title: 'Browse Categories | Kafinta',
  meta: [
    { name: 'description', content: 'Browse product categories to find what you need on Kafinta marketplace' }
  ] 
});

import { computed, onMounted } from 'vue'
import { useFiltersStore } from '~/stores/filters'
import { storeToRefs } from 'pinia'
import { useProductFilters } from '@/composables/useProductFilters'
import { useRoute } from 'vue-router'

const filtersStore = useFiltersStore()
const { categories, isLoading, error } = storeToRefs(filtersStore)
const productFilters = useProductFilters()
const route = useRoute()

// Check selections and redirect appropriately on page load
onMounted(async () => {
  await ensureDataLoaded();
  await productFilters.checkAndRedirect();
});

// Ensure required data is loaded
const ensureDataLoaded = async () => {
  try {
    // Ensure categories are loaded
    if (filtersStore.categories.length === 0) {
      await filtersStore.fetchCategories();
    }

    // Ensure locations are loaded
    if (filtersStore.locations.length === 0) {
      await filtersStore.fetchLocations();
    }

    // Update state based on URL parameters
    const locationSlug = typeof route.query.location === 'string' ? route.query.location : ''
    const rawLocationId = route.query['location_id[]'] || route.query.location_id
    const locationId = Array.isArray(rawLocationId) ? rawLocationId[0] : rawLocationId
    const location = filtersStore.locations.find(l => l.slug === locationSlug) ||
      filtersStore.locations.find(l => String(l.id) === String(locationId || ''))
    if (location) {
      productFilters.selectLocation(location)
    }
  } catch (error) {
    console.error('Error loading data:', error);
  }
};


// Simplified selection message
const selectionMessage = computed(() => {
  const selectedLocation = productFilters.selectedLocation;
  if (
    selectedLocation &&
    typeof selectedLocation.name === 'string' &&
    selectedLocation.name.trim() !== ''
  ) {
    return `Browse ${selectedLocation.name} categories`;
  }
  return 'Browse categories';
});

async function selectCategory(category) {
  await productFilters.selectCategoryAndNavigate(category);
}

// Use the new marketplace breadcrumbs composable
const { categoriesBreadcrumbs } = useMarketplaceBreadcrumbs()
const breadcrumbItems = categoriesBreadcrumbs

// Retry function for failed requests
async function retryFetchCategories() {
  filtersStore.clearFailedRequest('categories')
  await filtersStore.fetchCategories()
}

// No onMounted needed - useProductFilters composable handles initialization
</script>