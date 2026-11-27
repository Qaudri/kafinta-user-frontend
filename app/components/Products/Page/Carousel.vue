<template>
  <div class="w-full">
    <!-- Loading state -->
    <template v-if="isLoading">
      <UiSkeleton class="mb-4 w-full rounded-ui" height="25rem" />
      <div class="flex gap-2 mt-3 justify-center">
        <UiSkeleton v-for="i in 4" :key="i" class="rounded-md" height="4rem" width="5rem" />
      </div>
    </template>

    <!-- No images state -->
    <template v-else-if="!hasImages">
      <div class="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-ui border border-ui-border bg-surface-muted">
        <UiIcon name="image" size="xl" class="mb-3 text-content-muted" />
        <p class="text-center text-content-muted">
          No product images available
        </p>
      </div>
    </template>

    <!-- Images loaded state -->
    <template v-else>
      <Splide
        ref="mainSplide"
        :options="carouselOptions"
        aria-label="Product images carousel"
        class="mb-3 overflow-hidden rounded-ui"
        @moved="onMainMoved"
      >
        <SplideSlide v-for="(img, idx) in images" :key="img.id || idx">
          <img :src="img.path || img.url || img" :alt="`Product image ${idx + 1}`" class="aspect-[4/3] w-full rounded-ui border border-ui-border object-cover" />
        </SplideSlide>
        <template #arrows="{ splide }">
          <div class="splide__arrows">
            <button type="button" aria-label="Previous product image" class="splide__arrow splide__arrow--prev" @click="splide.go('<')">
              <UiIcon name="chevron-left" size="md" class="text-content" />
            </button>
            <button type="button" aria-label="Next product image" class="splide__arrow splide__arrow--next" @click="splide.go('>')">
              <UiIcon name="chevron-right" size="md" class="text-content" />
            </button>
          </div>
        </template>
      </Splide>
      <!-- Gallery Thumbnails -->
      <div class="flex gap-2 mt-3 justify-center">
        <button
          v-for="(img, idx) in images"
          :key="img.id || idx"
          @click="goToSlide(idx)"
          :class="[
            'overflow-hidden rounded-ui-sm border transition duration-ui focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
            idx === currentSlide ? 'border-brand ring-2 ring-brand' : 'border-ui-border'
          ]"
          :aria-label="`Show product image ${idx + 1}`"
          :aria-current="idx === currentSlide ? 'true' : undefined"
          class="h-16 w-20"
        >
          <img :src="img.path || img.url || img" :alt="`Thumbnail ${idx + 1}`" class="object-cover w-full h-full" />
        </button>
      </div>
    </template>
  </div>
</template>
<script setup>
import { ref, computed } from 'vue';
import { Splide, SplideSlide } from '@splidejs/vue-splide';
import '@splidejs/vue-splide/css';
import UiSkeleton from '~/components/Ui/Skeleton/Index.vue';

const props = defineProps({
  product: Object,
  isLoading: Boolean
});

const mainSplide = ref(null);
const currentSlide = ref(0);

const hasImages = computed(() => {
  return props.product?.images && props.product.images.length > 0;
});

const images = computed(() => {
  if (hasImages.value) {
    return props.product.images;
  }
  return [];
});

const carouselOptions = {
  type: 'loop',
  perPage: 1,
  perMove: 1,
  gap: '1rem',
  lazyLoad: 'nearby',
  arrows: true,
  pagination: true,
  autoplay: false,
  focus: 0,
  rewind: true,
  speed: 400,
  waitForTransition: false,
  easing: 'cubic-bezier(0.25, 1, 0.5, 1)',
  padding: { right: 0, left: 0 },
  breakpoints: {
    640: {
      perPage: 1,
      fixedWidth: '100%',
      focus: 'center',
      padding: { right: 0, left: 0 },
    },
    1024: {
      perPage: 1,
      fixedWidth: false,
      focus: 0,
      padding: { right: 0, left: 0 },
    },
  },
};

function goToSlide(idx) {
  currentSlide.value = idx;
  mainSplide.value?.go(idx);
}

function onMainMoved(newIdx) {
  currentSlide.value = newIdx;
}
</script>
<style scoped>
.splide__slide img {
  user-select: none;
}
</style>