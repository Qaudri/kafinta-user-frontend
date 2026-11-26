<template>
  <div class="bg-surface text-content">
    <Search @toggleSearchBox="toggleSearch" :searchBoxState="searchBox" />
    <NavigationNavBar
      :keep_button_hovered="searchButtonHovered"
      @toggleSearchBox="toggleSearch"
      :showMarketplaceLink="true"
      :showCart="true"
    />

    <main>
      <section class="border-b border-ui-border bg-surface pt-20">
        <div class="mx-auto grid min-h-[34rem] max-w-page md:grid-cols-2 lg:min-h-[40rem]">
          <div class="flex flex-col items-start justify-center px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
            <p class="mb-5 inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-sm font-medium text-brand">
              <span class="h-2 w-2 rounded-full bg-brand"></span>
              A better way to make a home
            </p>
            <h1 class="max-w-xl text-4xl font-semibold leading-tight tracking-tight text-content sm:text-5xl lg:text-6xl">
              Bring your dream home to life.
            </h1>
            <p class="mt-5 max-w-lg text-base leading-7 text-content-muted sm:text-lg">
              Find thoughtful pieces and skilled artisans to make your space feel like yours.
            </p>
            <div class="mt-8 flex flex-wrap items-center gap-3">
              <UiButton to="/marketplace" variant="primary" size="lg">
                Explore the marketplace
                <UiIcon name="arrow-right" size="sm" />
              </UiButton>
              <UiButton to="#artisan-services" variant="outline" size="lg">
                Hire an artisan
              </UiButton>
            </div>
          </div>

          <div class="relative mx-4 mb-4 min-h-72 overflow-hidden rounded-ui border border-ui-border bg-surface-muted md:my-8 md:mr-8 md:ml-0 md:min-h-0">
            <img
              src="/images/hero-bg.jpg"
              alt="A calm, light-filled living space with a chair, side table, and plants"
              class="absolute inset-0 h-full w-full object-cover object-[62%_center]"
            >
          </div>
        </div>
      </section>

      <div class="mx-auto max-w-page space-y-4 px-4 py-8 sm:px-6 lg:space-y-8 lg:px-8 lg:py-12">
        <CarouselsProductShowcase
          endpoint="/api/products/top"
          tag="Best sellers"
          title="Loved by our community"
          subtitle="Discover products customers return to and recommend."
          :seeAllUrl="{ path: '/marketplace/products', query: { sort: 'top' } }"
        />

        <CarouselsProductShowcase
          endpoint="/api/products/trending"
          tag="Trending"
          title="What's inspiring people now"
          subtitle="Explore products gaining attention across the marketplace."
          :seeAllUrl="{ path: '/marketplace/products', query: { sort: 'trending' } }"
        />

        <CarouselsProductShowcase
          endpoint="/api/products/featured"
          tag="Curated for you"
          title="A few standout finds"
          subtitle="A considered mix of pieces selected to spark ideas for your space."
          :seeAllUrl="{ path: '/marketplace/products', query: { sort: 'featured' } }"
        />
      </div>

      <section id="artisan-services" class="border-y border-ui-border bg-surface-muted">
        <Container>
          <div class="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
            <div>
              <p class="mb-3 text-sm font-medium uppercase tracking-wide text-brand">Made with skilled hands</p>
              <h2 class="max-w-xl text-3xl font-semibold leading-tight tracking-tight text-content sm:text-4xl">
                Make room for a little help.
              </h2>
              <p class="mt-4 max-w-xl leading-7 text-content-muted">
                Find home decor professionals who can help turn your ideas into a space you love.
              </p>

              <ul class="mt-8 divide-y divide-ui-border border-y border-ui-border">
                <li class="flex gap-3 py-4">
                  <span class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-white">
                    <UiIcon name="check" size="xs" :stroke-width="3" />
                  </span>
                  <div>
                    <h3 class="font-medium text-content">Options for every budget</h3>
                    <p class="mt-1 text-sm leading-6 text-content-muted">Choose services that fit your needs and your budget.</p>
                  </div>
                </li>
                <li class="flex gap-3 py-4">
                  <span class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-white">
                    <UiIcon name="check" size="xs" :stroke-width="3" />
                  </span>
                  <div>
                    <h3 class="font-medium text-content">Clear project-based pricing</h3>
                    <p class="mt-1 text-sm leading-6 text-content-muted">Know the price before work begins.</p>
                  </div>
                </li>
                <li class="flex gap-3 py-4">
                  <span class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-white">
                    <UiIcon name="check" size="xs" :stroke-width="3" />
                  </span>
                  <div>
                    <h3 class="font-medium text-content">Support throughout your project</h3>
                    <p class="mt-1 text-sm leading-6 text-content-muted">Get help when you need it, from start to finish.</p>
                  </div>
                </li>
              </ul>
            </div>

            <figure class="overflow-hidden rounded-ui border border-ui-border bg-surface">
              <video class="aspect-video w-full object-cover" controls preload="metadata">
                <source
                  src="https://res.cloudinary.com/dslsh7dej/video/upload/v1677841120/kafinta/office_nronxi.mp4"
                  type="video/mp4"
                >
              </video>
            </figure>
          </div>
        </Container>
      </section>

      <section>
        <Container>
          <div class="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p class="mb-2 text-sm font-medium uppercase tracking-wide text-brand">Find your room</p>
              <h2 class="text-3xl font-semibold tracking-tight text-content">Browse by location</h2>
              <p class="mt-2 text-content-muted">Explore products for the spaces that make a house a home.</p>
            </div>
          </div>
          <CarouselsLocations :onLocationSelect="selectLocation" />
        </Container>
      </section>

      <section class="border-y border-ui-border bg-surface-subtle">
        <Container>
          <div class="grid gap-8 lg:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.2fr)] lg:items-center lg:gap-12">
            <div class="max-w-md">
              <p class="mb-2 text-sm font-medium uppercase tracking-wide text-brand">Explore</p>
              <h2 class="text-3xl font-semibold tracking-tight text-content">Shop by category</h2>
              <p class="mt-2 text-content-muted">Start with what you need and find the right piece.</p>
              <UiButton to="/marketplace/categories" variant="outline" class="group mt-6">
                Explore categories
                <UiIcon name="arrow-right" size="sm" class="transition-transform duration-ui group-hover:translate-x-1" />
              </UiButton>
            </div>

            <div class="min-w-0">
              <div v-if="isLoading" class="flex flex-wrap gap-3">
                <UiSkeleton
                  v-for="(width, index) in categorySkeletonWidths"
                  :key="index"
                  :width="width"
                  height="2.75rem"
                />
              </div>

              <ul v-else-if="categories && categories.length" class="flex flex-wrap gap-3">
                <li v-for="item in categories" :key="item.id" class="max-w-full">
                  <UiButton
                    variant="outline"
                    class="max-w-full"
                    @click="selectCategory(item)"
                  >
                    <span class="max-w-xs break-words text-left">{{ item.name }}</span>
                    <UiIcon name="arrow-right" size="sm" class="shrink-0" />
                  </UiButton>
                </li>
              </ul>

              <div v-else-if="error" class="py-6">
                <UiResponse
                  status="error"
                  title="Categories unavailable"
                  :description="error"
                  action-label="Try again"
                  @action="retryFetchCategories"
                />
              </div>

              <div v-else class="rounded-ui border border-ui-border bg-surface p-6 text-center">
                <UiIcon name="circle-x" size="lg" class="mx-auto text-content-muted" />
                <h3 class="mt-4 text-lg font-semibold text-content">
                  No categories available
                </h3>
                <p class="mt-2 text-sm text-content-muted">
                  Check back later for new categories.
                </p>
                <UiButton variant="outline" class="mt-5" @click="retryFetchCategories">
                  Try again
                </UiButton>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </main>

    <NavigationFooter />
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useFiltersStore } from '~/stores/filters'
import { useProductFilters } from '~/composables/useProductFilters'

useHead({
  title: 'Kafinta | Home & Furniture Marketplace',
  meta: [
    { name: 'description', content: 'Discover furniture, home decor, and skilled artisans on Kafinta.' }
  ]
})

const filtersStore = useFiltersStore()
const { categories, isLoading, error } = storeToRefs(filtersStore)
const productFilters = useProductFilters()
const categorySkeletonWidths = ['8rem', '11rem', '9rem', '13rem', '10rem', '7rem', '12rem', '9rem']

const searchBox = ref(false)
const searchButtonHovered = ref(false)

function toggleSearch() {
  searchBox.value = !searchBox.value
  searchButtonHovered.value = !searchButtonHovered.value
}

async function selectCategory(item) {
  await productFilters.selectCategoryAndNavigate(item)
}

async function selectLocation(locationId) {
  await productFilters.selectLocationAndNavigate(locationId)
}

async function retryFetchCategories() {
  filtersStore.clearFailedRequest('categories')
  await filtersStore.fetchCategories()
}

onMounted(async () => {
  if (filtersStore.categories.length === 0) {
    await filtersStore.fetchCategories()
  }

  if (filtersStore.locations.length === 0) {
    await filtersStore.fetchLocations()
  }
})
</script>
