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

// Function to ensure subcategories are loaded for current category/location
const ensureSubcategoriesLoaded = async () => {
  const categorySlug = route.query.category;
  const locationSlug = route.query.location;

  if (!categorySlug || !locationSlug) {
    return;
  }

  try {
    // Ensure categories and locations are loaded
    if (filtersStore.categories.length === 0) {
      await filtersStore.fetchCategories();
    }
    if (filtersStore.locations.length === 0) {
      await filtersStore.fetchLocations();
    }

    // Find category and location objects
    const category = filtersStore.categories.find(c => c.slug === categorySlug);
    const location = filtersStore.locations.find(l => l.slug === locationSlug);

    if (category && location) {
      // Fetch subcategories if not already loaded or if empty
      if (subcategories.value.length === 0) {
        await filtersStore.fetchSubcategories(category.id, location.id);
      }

      // Update the composable state to match URL
      productFilters.selectCategory(category);
      productFilters.selectLocation(location);
    }
  } catch (error) {
    console.error('Error loading subcategories:', error);
  }
};

// Use the new marketplace breadcrumbs composable
const { subcategoriesBreadcrumbs } = useMarketplaceBreadcrumbs()
const breadcrumbItems = subcategoriesBreadcrumbs

// Add contextual message based on selected category and location
const selectionMessage = computed(() => {
  const selectedCategory = productFilters.selectedCategory;
  const selectedLocation = productFilters.selectedLocation;
  if (
    selectedCategory &&
    typeof selectedCategory.name === 'string' &&
    selectedCategory.name.trim() !== '' &&
    selectedLocation &&
    typeof selectedLocation.name === 'string' &&
    selectedLocation.name.trim() !== ''
  ) {
    return `Browse ${selectedLocation.name} ${selectedCategory.name}`;
  } else if (
    selectedCategory &&
    typeof selectedCategory.name === 'string' &&
    selectedCategory.name.trim() !== ''
  ) {
    return `Browse ${selectedCategory.name} subcategories`;
  } else if (
    selectedLocation &&
    typeof selectedLocation.name === 'string' &&
    selectedLocation.name.trim() !== ''
  ) {
    return `Browse ${selectedLocation.name} subcategories`;
  }
  return 'Browse subcategories';
});

async function selectSubcategory(subcategory) {
  await productFilters.selectSubcategoryAndNavigate(subcategory);
}

// Retry function for failed requests
async function retryFetchSubcategories() {
  const categorySlug = route.query.category;
  const locationSlug = route.query.location;

  if (!categorySlug || !locationSlug) {
    return;
  }

  try {
    const category = filtersStore.categories.find(c => c.slug === categorySlug);
    const location = filtersStore.locations.find(l => l.slug === locationSlug);

    if (category && location) {
      filtersStore.clearFailedRequest(`subcategories_${category.id}_${location.id}`)
      await filtersStore.fetchSubcategories(category.id, location.id);
    }
  } catch (error) {
    console.error('Error retrying subcategories:', error);
  }
}

// No onMounted needed - useProductFilters composable handles initialization
</script>


