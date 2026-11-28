<template>
  <LayoutsMarketplace>
    <Container :addTopBottomPadding="false" class="pb-16 py-8 sm:py-10">
      <header class="flex flex-wrap items-center justify-between gap-4">
        <div class="min-w-0">
          <h1 class="text-2xl font-semibold tracking-tight text-content sm:text-3xl">{{ selectionMessage }}</h1>
          <UiBreadcrumbs class="mt-2" :model="breadcrumbItems" />
        </div>
        <UiButton variant="outline" @click="productFilters.changeCategory">
          Change category
        </UiButton>
      </header>

      <ul class="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <li v-if="isLoading" v-for="n in 12" :key="n">
          <UiCards skeleton />
        </li>
        <li v-else-if="error" class="col-span-full">
          <UiResponse
            status="error"
            title="Rooms unavailable"
            :description="error"
            action-label="Try again"
            @action="retryFetchLocations"
          />
        </li>
        <li v-else-if="!locations.length" class="col-span-full">
          <div class="rounded-ui border border-ui-border bg-surface px-6 py-10 text-center">
            <h2 class="text-lg font-semibold text-content">No rooms available</h2>
            <p class="mt-2 text-sm text-content-muted">Check back later for new spaces to explore.</p>
          </div>
        </li>
        <li v-else v-for="location in locations" :key="location.id">
          <UiCards @clicked="selectLocation(location)" :title="location.name" :src="location.image_path" class="w-full" />
        </li>
      </ul>
    </Container>
  </LayoutsMarketplace>
</template>
<script setup>
useHead({
  title: 'Browse Locations | Kafinta',
  meta: [
    { name: 'description', content: 'Browse products by room location on Kafinta marketplace' }
  ]
});

import { computed, onMounted } from 'vue'
import { useFiltersStore } from '~/stores/filters'
import { storeToRefs } from 'pinia'
import { useProductFilters } from '@/composables/useProductFilters'
import { useRoute } from 'vue-router'

const filtersStore = useFiltersStore()
const { locations, isLoading, error } = storeToRefs(filtersStore)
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
    const categorySlug = typeof route.query.category === 'string' ? route.query.category : ''
    const rawCategoryId = route.query.category_id
    const categoryId = Array.isArray(rawCategoryId) ? rawCategoryId[0] : rawCategoryId
    const category = filtersStore.categories.find(c => c.slug === categorySlug) ||
      filtersStore.categories.find(c => String(c.id) === String(categoryId || ''))
    if (category) {
      productFilters.selectCategory(category)
    }
  } catch (error) {
    console.error('Error loading data:', error);
  }
};

// Use the new marketplace breadcrumbs composable
const { locationsBreadcrumbs } = useMarketplaceBreadcrumbs()
const breadcrumbItems = locationsBreadcrumbs
// Simplified selection message
const selectionMessage = computed(() => {
  const selectedCategory = productFilters.selectedCategory;
  if (
    selectedCategory &&
    typeof selectedCategory.name === 'string' &&
    selectedCategory.name.trim() !== ''
  ) {
    return `Browse locations for ${selectedCategory.name}`;
  }
  return 'Browse locations';
});

async function selectLocation(location) {
  await productFilters.selectLocationAndNavigate(location);
}

// Retry function for failed requests
async function retryFetchLocations() {
  filtersStore.clearFailedRequest('locations')
  await filtersStore.fetchLocations()
}

// No onMounted needed - useProductFilters composable handles initialization
</script>


