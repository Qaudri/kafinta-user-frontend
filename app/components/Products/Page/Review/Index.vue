<template>
  <div class="py-4">
    <template v-if="isLoading">
      <UiSkeleton height="2rem" class="mb-3 w-1/2" />
      <UiSkeleton height="1.5rem" class="mb-2 w-1/3" />
      <UiSkeleton height="1.5rem" class="mb-2 w-1/4" />
      <UiSkeleton height="1.5rem" class="mb-2 w-1/2" />
      <UiSkeleton height="6rem" v-for="i in 3" :key="i" class="mb-3 w-full" />
    </template>
    <template v-else>
      <h2 class="text-xl font-semibold text-content">Customer reviews</h2>
      <div class="mt-3 rounded-ui border border-ui-border bg-surface p-5">
        <div class="flex flex-col md:flex-row gap-5 lg:gap-10 justify-between items-start md:items-center">
          <div>
            <p class="text-2xl font-semibold text-content">{{ product?.rating || 0 }} out of 5</p>
            <ProductsReviewStars :review="Number(product?.rating || 0)" />
            <p class="mt-2 text-sm text-content-muted">
              {{ reviewCount }} rating{{ reviewCount !== 1 ? 's' : '' }} and review{{ reviewCount !== 1 ? 's' : '' }}
            </p>

            <div v-if="reviewCount > 0" class="grid gap-1 mt-5">
              <div class="flex gap-2 items-center" v-for="rating in reversedItems" :key="rating.rating">
                <span class="text-sm text-content">{{ rating.rating }}</span>
                <UiIcon name="star" size="xs" class="text-brand [&>svg]:fill-current" />
                <div class="h-2 w-36 rounded-full bg-surface-muted">
                  <div :style="{ width: `${rating.percentage}%` }" class="h-2 rounded-full bg-brand"></div>
                </div>
                <span class="text-xs text-content-muted">{{ rating.percentage }}%</span>
              </div>
            </div>
          </div>
          <ProductsPageReviewBreakdown v-if="reviewCount > 0" />
        </div>

        <hr v-if="reviewCount > 0" class="my-5 border-ui-border">

        <div v-if="reviewCount > 0 && reviewItems.length > 0" class="grid divide-y divide-ui-border">
          <div v-for="review in reviewItems" :key="review.id || review.reviewer || review.date" class="py-4 first:pt-0 last:pb-0">
            <ProductsReviewItem
              :review="review.rating || review.value || product?.rating || 0"
              :text="review.comment || review.text || 'No comment provided.'"
              :reviewer="review.reviewer?.name || review.user?.name || review.reviewer || 'Verified buyer'"
              :date="review.created_at ? new Date(review.created_at).toLocaleDateString() : (review.date || new Date().toLocaleDateString())"
            />
          </div>
        </div>

        <div v-else class="py-8 text-center">
          <h3 class="font-semibold text-content">No reviews yet</h3>
          <p class="mt-2 text-sm text-content-muted">
            Be the first to review this product once you’ve purchased it.
          </p>
        </div>
      </div>
    </template>
  </div>
</template>
<script setup>
import { computed } from 'vue';
import UiSkeleton from '~/components/Ui/Skeleton/Index.vue';
import ProductsReviewStars from '~/components/Products/Review/Stars.vue';
import ProductsPageReviewBreakdown from '~/components/Products/Page/Review/Breakdown.vue';
import ProductsReviewItem from '~/components/Products/Review/Item.vue';
const props = defineProps({
  product: Object,
  isLoading: Boolean
});

const reviewCount = computed(() => Number(props.product?.review_count || props.product?.reviews_count || 0))

const reviewItems = computed(() => {
  if (Array.isArray(props.product?.reviews)) {
    return props.product.reviews
  }
  return []
})

const ratings = [
  { rating: 1, percentage: 60 },
  { rating: 2, percentage: 15 },
  { rating: 3, percentage: 5 },
  { rating: 4, percentage: 5 },
  { rating: 5, percentage: 15 },
];
const reversedItems = ratings.slice().reverse();
</script>