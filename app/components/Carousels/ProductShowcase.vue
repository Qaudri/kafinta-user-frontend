<template>
  <section v-if="showSection" class="relative">
    <div class="py-4 sm:py-6 lg:py-8">
      <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div class="max-w-2xl space-y-2">
          <div class="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] text-brand">
            <span class="h-2 w-2 rounded-full bg-brand"></span>
            {{ tag }}
          </div>
          <div>
            <h2 class="text-xl font-semibold text-content md:text-2xl 2xl:text-3xl">
              {{ title }}
            </h2>
            <p class="mt-1 max-w-2xl text-content-muted">
              {{ subtitle }}
            </p>
          </div>
        </div>

        <UiButtonsSecondary v-if="seeAllUrl" :url="seeAllUrl" class="w-fit flex items-center gap-2">
          See All
          <UiIconsChevron class="w-4 h-4 rotate-90" />
        </UiButtonsSecondary>
      </div>

      <div v-if="isLoading" class="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <UiSkeleton v-for="i in skeletonCount" :key="`product-skeleton-${endpoint}-${i}`" height="22rem" class="rounded-ui" />
      </div>

      <div v-else-if="error" class="mt-6">
        <UiResponse
          status="error"
          title="Products unavailable"
          :description="error"
          action-label="Retry"
          @action="fetchProducts"
        />
      </div>

      <div v-else class="mt-6">
        <Splide :options="splideOptions" :aria-label="title" class="product-showcase-splide">
          <SplideSlide v-for="product in products" :key="product.id">
            <div class="h-full pr-1 pb-1">
              <ProductsCard
                :slug="product.slug"
                :name="product.name"
                :price="product.price"
                :image="product.image"
                :rating="product.rating"
                :reviewCount="product.reviewCount"
                :salesCount="product.salesCount"
                :locations="product.locations"
              />
            </div>
          </SplideSlide>
        </Splide>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { Splide, SplideSlide } from '@splidejs/vue-splide'
import '@splidejs/vue-splide/css'
import '~/assets/css/carousel.css'
import { useWindowSize } from '@vueuse/core'
import { useProductsCarousel } from '~/composables/useProductsCarousel'

interface Props {
  endpoint: '/api/products/top' | '/api/products/trending' | '/api/products/featured'
  title: string
  subtitle: string
  tag?: string
  seeAllUrl?: any
}

const props = withDefaults(defineProps<Props>(), {
  tag: 'Products',
  seeAllUrl: undefined
})

const { width } = useWindowSize()
const { products, isLoading, error, fetchProducts } = useProductsCarousel({
  endpoint: props.endpoint,
  hideEmpty: true
})

const showSection = computed(() => isLoading.value || products.value.length > 0 || !!error.value)

const skeletonCount = computed(() => {
  if (width.value >= 1024) return 4
  if (width.value >= 640) return 2
  return 1
})

const splideOptions = computed(() => ({
  type: 'loop',
  perPage: 4,
  perMove: 1,
  gap: '1rem',
  arrows: true,
  pagination: false,
  autoplay: false,
  focus: 0,
  rewind: true,
  speed: 450,
  breakpoints: {
    1536: { perPage: 4 },
    1280: { perPage: 3 },
    1024: { perPage: 2 },
    640: { perPage: 1, fixedWidth: '85%', focus: 'center' }
  }
}))

onMounted(() => {
  fetchProducts()
})
</script>

<style scoped>
.product-showcase-splide :deep(.splide__track) {
  padding-bottom: 0.25rem;
}
</style>
