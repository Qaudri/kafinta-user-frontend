<template>
  <LayoutsMarketplace>
    <Container :addTopBottomPadding="false" class="pb-16 py-8 sm:py-10">
      <header class="flex flex-wrap items-center justify-between gap-4">
        <div class="min-w-0">
          <h1 class="text-2xl font-semibold tracking-tight text-content sm:text-3xl">{{ selectionMessage }}</h1>
          <UiBreadcrumbs class="mt-2" :model="breadcrumbItems" />
        </div>
        <div class="flex flex-wrap gap-2">
          <UiButton variant="outline" @click="productFilters.changeCategory">Change category</UiButton>
          <UiButton variant="outline" @click="productFilters.changeLocation">
            <span class="inline-flex items-center gap-2">
              <UiIcon name="map-pin" size="sm" />
              Change room
            </span>
          </UiButton>
        </div>
      </header>

      <ul class="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <li v-if="isLoading" v-for="n in 12" :key="n">
          <UiCards skeleton />
        </li>
        <li v-else-if="error" class="col-span-full">
          <UiResponse
            status="error"
            title="Subcategories unavailable"
            :description="error"
            action-label="Try again"
            @action="retryFetchSubcategories"
          />
        </li>
        <li v-else-if="subcategories.length === 0" class="col-span-full">
          <div class="rounded-ui border border-ui-border bg-surface p-8 text-center">
            <h2 class="text-lg font-semibold text-content">No subcategories found</h2>
            <p class="mt-2 text-sm text-content-muted">
              We couldn't find any items that match your selection.
            </p>
            <div class="mt-5 flex flex-wrap items-center justify-center gap-3">
              <UiButton variant="outline" :to="{ name: 'marketplace-categories' }">Change category</UiButton>
              <UiButton variant="outline" :to="{ name: 'marketplace-locations' }">Change room</UiButton>
            </div>
          </div>
        </li>
        <li v-else v-for="subcategory in subcategories" :key="subcategory.id">
          <UiCards @clicked="selectSubcategory(subcategory)" :title="subcategory.name" :src="subcategory.image_path" class="w-full" />
        </li>
      </ul>
    </Container>
  </LayoutsMarketplace>
</template>
<script setup>
useHead({
  title: 'Browse Subcategories | Kafinta',
  meta: [
    { name: 'description', content: 'Browse product subcategories to find specific items on Kafinta marketplace' }
  ]
});

import { computed, onMounted } from 'vue'
import { useFiltersStore } from '~/stores/filters'
import { storeToRefs } from 'pinia'
import { useProductFilters } from '@/composables/useProductFilters'
import { useRoute } from 'vue-router'

const filtersStore = useFiltersStore()
const { subcategories, isLoading, error } = storeToRefs(filtersStore)
const productFilters = useProductFilters()
const route = useRoute()

// Ensure required data is loaded on mount
onMounted(async () => {
  await productFilters.checkAndRedirect();
  await ensureSubcategoriesLoaded();
});

// Function to ensure subcategories are loaded for the current category
const ensureSubcategoriesLoaded = async () => {
  const categorySlug = typeof route.query.category === 'string' ? route.query.category : ''
  const rawCategoryId = route.query.category_id
  const categoryIdFromQuery = Array.isArray(rawCategoryId) ? rawCategoryId[0] : rawCategoryId
  const locationSlug = typeof route.query.location === 'string' ? route.query.location : ''

  if (!categorySlug && !categoryIdFromQuery) return

  try {
    if (filtersStore.categories.length === 0) {
      await filtersStore.fetchCategories();
    }
    if (locationSlug && filtersStore.locations.length === 0) {
      await filtersStore.fetchLocations();
    }

    const category = filtersStore.categories.find(c => c.slug === categorySlug) ||
      filtersStore.categories.find(c => String(c.id) === String(categoryIdFromQuery || ''));
    const location = locationSlug
      ? filtersStore.locations.find(l => l.slug === locationSlug)
      : null
    const categoryId = category?.id || Number(categoryIdFromQuery)

    if (categoryId) {
      if (category) productFilters.selectCategory(category);
      if (location) productFilters.selectLocation(location);
      await filtersStore.fetchSubcategories(categoryId);
    }
  } catch (error) {
    console.error('Error loading subcategories:', error);
  }
};

// Use the new marketplace breadcrumbs composable
const { subcategoriesBreadcrumbs } = useMarketplaceBreadcrumbs()
const breadcrumbItems = subcategoriesBreadcrumbs

// Add contextual message based on the selected category and optional location
const selectionMessage = computed(() => {
  const selectedCategory = productFilters.selectedCategory;
  const selectedLocation = productFilters.selectedLocation;
  if (!selectedCategory?.name) return 'Browse subcategories'

  const categoryMessage = `Browse ${selectedCategory.name} subcategories`
  return selectedLocation?.name
    ? `${categoryMessage} in ${selectedLocation.name}`
    : categoryMessage
});

async function selectSubcategory(subcategory) {
  await productFilters.selectSubcategoryAndNavigate(subcategory);
}

// Retry function for failed requests
async function retryFetchSubcategories() {
  const categorySlug = typeof route.query.category === 'string' ? route.query.category : ''
  const rawCategoryId = route.query.category_id
  const categoryIdFromQuery = Array.isArray(rawCategoryId) ? rawCategoryId[0] : rawCategoryId

  if (!categorySlug && !categoryIdFromQuery) return

  try {
    const category = filtersStore.categories.find(c => c.slug === categorySlug) ||
      filtersStore.categories.find(c => String(c.id) === String(categoryIdFromQuery || ''));
    const categoryId = category?.id || Number(categoryIdFromQuery)

    if (categoryId) {
      filtersStore.clearFailedRequest(`subcategories-${categoryId}`)
      await filtersStore.fetchSubcategories(categoryId);
    }
  } catch (error) {
    console.error('Error retrying subcategories:', error);
  }
}

// No onMounted needed - useProductFilters composable handles initialization
</script>


