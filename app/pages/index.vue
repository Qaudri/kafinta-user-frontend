<template>
  <div class="select-none">
    <Search @toggleSearchBox="toggleSearch()" :searchBoxState="searchBox" />
    <header>
      <NavigationNavBar
        :keep_button_hovered="search_button_hovered"
        @toggleSearchBox="toggleSearch()"
        :showMarketplaceLink="true"
        :showCart="true"
      />
      <div class="py-36 lg:py-48 2xl:py-56 hero-bg grid place-items-center">
        <Container class="flex justify-between w-full">
          <div class="w-full md:w-2/3 lg:w-1/2">
            <UiTypographyH1 class="mb-2">Bring Your Dream <br> Home To Life</UiTypographyH1>
            <UiTypographyP>Find inspiration, products and the pros to make it happen <br> — all in one place</UiTypographyP>

            <div class="flex gap-5 mt-5 items-center">
              <UiButtonsPrimary :url="{name: 'marketplace'}">Explore Our Store</UiButtonsPrimary>
              <UiButton variant="hero" class="hidden md:inline-flex">Hire Artisans</UiButton>
            </div>
          </div>

          <div class="w-full hidden md:w-1/3 lg:w-1/2 h-full md:block py-20"></div>
        </Container>

      </div>
    </header>

    <Container class="space-y-6">
      <CarouselsProductShowcase
        endpoint="/api/products/top"
        tag="Best Sellers"
        title="Top Products"
        subtitle="All-time best sellers chosen by customer demand and repeat purchases."
        :seeAllUrl="{ path: '/marketplace/products', query: { sort: 'top' } }"
      />

      <CarouselsProductShowcase
        endpoint="/api/products/trending"
        tag="Trending Now"
        title="Hot Right Now"
        subtitle="Products picking up momentum from recent sales activity."
        :seeAllUrl="{ path: '/marketplace/products', query: { sort: 'trending' } }"
      />

      <CarouselsProductShowcase
        endpoint="/api/products/featured"
        tag="Curated"
        title="Featured Picks"
        subtitle="A curated mix of standout products and highlighted selections."
        :seeAllUrl="{ path: '/marketplace/products', query: { sort: 'featured' } }"
      />
    </Container>

    <section class="bg-primary bg-opacity-10">
      <Container class="max-w-7xl mx-auto lg:flex items-center justify-center gap-10">
        <div class="flex flex-col gap-6">
          <UiTypographyH2>A whole world of home decor talent at your fingertips</UiTypographyH2>

          <div>
            <UiTypographyH3 class="flex items-center gap-3 mb-2">
              <span> <img src="/images/icons/checked_circle.svg" class="w-7 h-7" alt=""> </span>
              The best for every budget
            </UiTypographyH3>
            <UiTypographyP>Find high-quality services at every price point. No hourly rates, just project-based pricing.</UiTypographyP>
          </div>

          <div>
            <UiTypographyH3 class="flex items-center gap-3 mb-2">
              <span> <img src="/images/icons/checked_circle.svg" class="w-7 h-7" alt=""> </span>
              Quality work done quickly
            </UiTypographyH3>
            <UiTypographyP>Find the right freelancer to begin working on your project within minutes.</UiTypographyP>
          </div>

          <div>
            <UiTypographyH3 class="flex items-center gap-3 mb-2">
              <span> <img src="/images/icons/checked_circle.svg" class="w-7 h-7" alt=""> </span>
              Protected payments, every time
            </UiTypographyH3>
            <UiTypographyP>Always know what you'll pay upfront. Your payment isn't released until you receive the product or approve the work.</UiTypographyP>
          </div>

          <div>
            <UiTypographyH3 class="font-medium text-lg text-secondary flex items-center gap-3 mb-2">
              <span> <img src="/images/icons/checked_circle.svg" class="w-7 h-7" alt=""> </span>
              24/7 support
            </UiTypographyH3>
            <UiTypographyP>Questions? Our round-the-clock support team is available to help anytime, anywhere.</UiTypographyP>
          </div>
        </div>

        <figure class="w-full md:min-w-1/2 lg:ml-10 mt-10">
          <video controls preload="metadata">
            <source
              src="https://res.cloudinary.com/dslsh7dej/video/upload/v1677841120/kafinta/office_nronxi.mp4"
              type="video/mp4" />
          </video>
        </figure>
      </Container>
    </section>

    <Container>
      <UiTypographyH2 class="text-secondary text-2xl md:text-3xl 2xl:text-4xl font-medium">Browse by Locations</UiTypographyH2>
      <UiTypographyP>Search for products based on the rooms they are found in.</UiTypographyP>
      <CarouselsLocations :onLocationSelect="selectLocation" />
    </Container>

    <Container  class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="bg-primary bg-opacity-10 p-4 grid place-items-center text-left">
        <div>
          <UiTypographyH2>Explore our categories</UiTypographyH2>
          <UiTypographyP>Find the products you want easily</UiTypographyP>
        </div>
      </div>

      <!-- Loading state -->
      <div v-if="isLoading" class="col-span-2 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        <UiSkeleton v-for="n in 12" :key="n" height="42px" />
      </div>

      <!-- Content loaded successfully -->
      <ul v-else-if="categories && categories.length" class="col-span-2 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        <li v-for="item in categories" :key="item.id">
          <UiButtonsTertiary
            :flexdisplay="true"
            @clicked="selectCategory(item)"
            class="truncate"
          >
            {{ item.name }}
          </UiButtonsTertiary>
        </li>
      </ul>

      <!-- Error state - only shown when not loading and either there's an error or no categories -->
      <div v-else class="col-span-2">
        <div class="mx-auto max-w-md rounded-3xl border border-accent-200 bg-white p-8 text-center shadow-[0_10px_30px_rgba(15,23,42,0.04)]">
          <div class="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary/5 text-primary">
            <UiIconsError class="h-10 w-10" />
          </div>
          <div class="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
            <span class="h-2 w-2 rounded-full bg-primary"></span>
            Categories
          </div>
          <UiTypographyH3 class="mt-5 text-secondary">
            {{ error || 'No categories available' }}
          </UiTypographyH3>
          <UiTypographyP v-if="!error" class="mt-2 text-accent-600">
            Check back later for new categories.
          </UiTypographyP>
          <button
            @click="retryFetchCategories"
            class="mt-6 w-full rounded-full bg-primary px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-primary/90"
          >
            Try Again
          </button>
        </div>
      </div>

    </Container>
    <NavigationFooter />
  </div>
</template>
<script setup>
import { ref, onMounted } from 'vue'
import { useFiltersStore } from '~/stores/filters'
import { storeToRefs } from 'pinia'
import { useProductFilters } from '@/composables/useProductFilters'
import UiIconsError from '~/components/Ui/Icons/Error.vue'

const filtersStore = useFiltersStore()
const { categories, isLoading, error } = storeToRefs(filtersStore)
const productFilters = useProductFilters();

const searchBox = ref(false);
const search_button_hovered = ref(false);

const toggleSearch = () => {
  searchBox.value = !searchBox.value;
  search_button_hovered.value = !search_button_hovered.value;
}

async function selectCategory(item) {
  await productFilters.selectCategoryAndNavigate(item);
}

async function selectLocation(locationId) {
  await productFilters.selectLocationAndNavigate(locationId);
}

async function retryFetchCategories() {
  await filtersStore.fetchCategories();
}

// Fetch categories and locations on mount
onMounted(async () => {
  if (filtersStore.categories.length === 0) {
    await filtersStore.fetchCategories();
  }

  if (filtersStore.locations.length === 0) {
    await filtersStore.fetchLocations();
  }
})
</script>
<style>
.hero-bg {
  background: url('/images/hero-bg.jpg');
  background-size: cover;
  background-position: center;
}
</style>
