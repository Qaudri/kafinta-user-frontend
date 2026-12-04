<template>
  <LayoutsMarketplace>
    <section class="border-b border-ui-border bg-surface-subtle">
      <Container :addTopBottomPadding="false" class="py-10 sm:py-12">
        <div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div class="max-w-2xl">
            <p class="mb-2 text-sm font-medium uppercase tracking-wide text-brand">Find your room</p>
            <h1 class="text-3xl font-semibold tracking-tight text-content sm:text-4xl">Shop by space</h1>
            <p class="mt-2 text-content-muted">Explore furniture and home essentials for the places you live in.</p>
          </div>
          <UiButton to="/marketplace/locations" variant="plain" class="group w-fit whitespace-nowrap">
            Browse all rooms
            <UiIcon name="arrow-right" size="sm" class="transition-transform duration-ui group-hover:translate-x-1" />
          </UiButton>
        </div>

        <div v-if="isLoading" class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <UiSkeleton v-for="i in 4" :key="`room-skeleton-${i}`" height="7.5rem" class="rounded-ui" />
        </div>

        <div v-else-if="locationsError" class="grid min-h-56 place-items-center">
          <UiResponse
            status="error"
            title="Rooms unavailable"
            :description="locationsError"
            action-label="Try again"
            @action="retryFetchLocations"
          />
        </div>

        <ul v-else-if="displayedLocations.length" class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <li v-for="location in displayedLocations" :key="location.id">
            <button
              type="button"
              @click="navigateToLocation(location)"
              class="group flex min-h-30 w-full items-center gap-4 rounded-ui border border-ui-border bg-surface p-4 text-left transition-colors duration-ui hover:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <span class="flex h-14 w-14 shrink-0 items-center justify-center rounded-ui bg-brand/10">
                <img class="h-10 w-10 object-contain" :alt="''" :src="getAssetUrl(location.icon)" />
              </span>
              <span class="min-w-0 flex-1">
                <span class="block font-semibold text-content">{{ location.name }}</span>
                <span class="mt-1 block text-sm text-content-muted">{{ location.products }}</span>
              </span>
              <UiIcon name="arrow-right" size="sm" class="shrink-0 text-content-muted transition-transform duration-ui group-hover:translate-x-1 group-hover:text-brand" />
            </button>
          </li>
        </ul>

        <div v-else class="rounded-ui border border-ui-border bg-surface px-6 py-10 text-center">
          <h2 class="text-lg font-semibold text-content">No rooms available</h2>
          <p class="mt-2 text-sm text-content-muted">Check back later for new spaces to explore.</p>
        </div>
      </Container>
    </section>

    <section class="py-6 sm:py-10">
      <Container class="space-y-8">
        <CarouselsProductShowcase
          endpoint="/api/products/top"
          tag="Best Sellers"
          title="All-Time Top Products"
          subtitle="The products our customers return to most often."
          :seeAllUrl="{ path: '/marketplace/products', query: { sort: 'top' } }"
          />

        <CarouselsProductShowcase
          endpoint="/api/products/trending"
          tag="Trending"
          title="Trending Products"
          subtitle="What’s gaining traction right now based on recent buying activity."
          :seeAllUrl="{ path: '/marketplace/products', query: { sort: 'trending' } }"
          />

        <CarouselsProductShowcase
          endpoint="/api/products/featured"
          tag="Featured"
          title="Featured Products"
          subtitle="A curated selection of highlighted products from the marketplace."
          :seeAllUrl="{ path: '/marketplace/products', query: { sort: 'featured' } }"
          />
      </Container>
    </section>
  </LayoutsMarketplace>
</template>
<script setup>
useHead({
  title: 'Browse Marketplace | Kafinta',
  meta: [
    { name: 'description', content: 'Discover and shop products from top sellers on Kafinta marketplace' }
  ]
});

import { ref, computed, onMounted } from 'vue';
import { useProductFilters } from '~/composables/useProductFilters';
import { useFiltersStore } from '~/stores/filters';
import { storeToRefs } from 'pinia';
import { resolveBackendAssetUrl } from '~/utils/assetUrl';

const filtersStore = useFiltersStore();
const { categories, locations: apiLocations, isLoading } = storeToRefs(filtersStore);
const productFilters = useProductFilters();
const runtimeConfig = useRuntimeConfig();
const locationsError = ref('');
const getAssetUrl = (path) => resolveBackendAssetUrl(path, runtimeConfig.public.base_url);

// Map location names to local icon paths and product descriptions
const locationMetadata = {
  'Bedroom': {
    icon: '/images/room_icons/bedroom.svg',
    products: 'Beds, pillows, bedsheets, lamps...'
  },
  'Living Room': {
    icon: '/images/room_icons/living_room.svg',
    products: 'Sofas, couches, tables ...'
  },
  'Kitchen': {
    icon: '/images/room_icons/kitchen.svg',
    products: 'Fixtures, tables, kitchen tops...'
  },
  'Dining': {
    icon: '/images/room_icons/dining.svg',
    products: 'Chairs, tables, utensils...'
  },
  'Dining Room': {
    icon: '/images/room_icons/dining.svg',
    products: 'Chairs, tables, utensils...'
  }
};

// Display only the first 4 locations with metadata
const displayedLocations = computed(() =>
  apiLocations.value.slice(0, 4).map(location => ({
    ...location,
    icon: locationMetadata[location.name]?.icon || location.image_path,
    products: locationMetadata[location.name]?.products || 'Browse products'
  }))
);

const navigateToLocation = async (location) => {
  await productFilters.selectLocationAndNavigate(location);
};

async function retryFetchLocations() {
  await loadLocations(true)
}

async function loadLocations(force = false) {
  locationsError.value = ''
  const result = await filtersStore.fetchLocations({ force })
  if (result === false && !apiLocations.value.length) {
    locationsError.value = filtersStore.error || 'Unable to load rooms. Please try again.'
  }
}

// Load the category and location data needed by the marketplace landing page
onMounted(async () => {
  if (categories.value.length === 0) {
    await filtersStore.fetchCategories();
  }

  if (apiLocations.value.length === 0) {
    await loadLocations();
  }
});
</script>
