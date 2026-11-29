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
            <p class="text-2xl font-semibold text-content">{{ averageRatingLabel }} out of 5</p>
            <ProductsReviewStars :review="averageRating" />
            <p class="mt-2 text-sm text-content-muted">
              {{ reviewCount }} review{{ reviewCount !== 1 ? 's' : '' }}
            </p>

            <div v-if="reviewCount > 0" class="grid gap-1 mt-5">
              <div class="flex gap-2 items-center" v-for="band in distribution" :key="band.rating">
                <span class="text-sm text-content">{{ band.rating }}</span>
                <UiIcon name="star" size="xs" class="text-brand [&>svg]:fill-current" />
                <div class="h-2 w-36 rounded-full bg-surface-muted">
                  <div :style="{ width: `${band.percentage}%` }" class="h-2 rounded-full bg-brand"></div>
                </div>
                <span class="text-xs text-content-muted">{{ band.percentage }}%</span>
              </div>
            </div>
          </div>
          <ProductsPageReviewBreakdown v-if="reviewCount > 0" :breakdown="aspectBreakdown" />
        </div>

        <hr v-if="reviewCount > 0" class="my-5 border-ui-border">

        <div v-if="reviewCount > 0 && reviewItems.length > 0" class="grid divide-y divide-ui-border">
          <div v-for="review in reviewItems" :key="review.id" class="py-4 first:pt-0 last:pb-0">
            <ProductsReviewItem
              :review="Number(review.overall_rating || 0)"
              :text="review.comment || 'No comment provided.'"
              :reviewer="review.user?.username || review.reviewer?.name || 'Verified buyer'"
              :date="review.created_at ? new Date(review.created_at).toLocaleDateString() : new Date().toLocaleDateString()"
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
  product: {
    type: Object,
    default: null
  },
  reviews: {
    type: Array,
    default: () => []
  },
  isLoading: Boolean
});

// The product payload carries an aggregate under review_summary; the review
// list itself is fetched separately and passed in as `reviews`.
const summary = computed(() => props.product?.review_summary || {});

const averageRating = computed(() =>
  Number(summary.value.overall_rating ?? props.product?.rating ?? 0)
);

const averageRatingLabel = computed(() => averageRating.value.toFixed(1));

const reviewItems = computed(() => {
  if (Array.isArray(props.reviews) && props.reviews.length) return props.reviews;
  if (Array.isArray(props.product?.latest_reviews)) return props.product.latest_reviews;
  return [];
});

// Prefer the aggregate, but let a freshly submitted review show immediately
// even when the product payload has not been refetched.
const reviewCount = computed(() =>
  Math.max(Number(summary.value.review_count || 0), reviewItems.value.length)
);

// Distribution is derived from the loaded reviews rather than assumed.
const distribution = computed(() => {
  const bands = [5, 4, 3, 2, 1].map(rating => ({ rating, count: 0 }));
  for (const review of reviewItems.value) {
    const rounded = Math.round(Number(review.overall_rating || review.rating || 0));
    const band = bands.find(item => item.rating === rounded);
    if (band) band.count += 1;
  }
  const total = reviewItems.value.length || 1;
  return bands.map(band => ({
    rating: band.rating,
    percentage: Math.round((band.count / total) * 100)
  }));
});

// Aspect averages for the breakdown circles.
const aspectBreakdown = computed(() => {
  const aspects = [
    { id: 1, key: 'value_for_money', title: 'Value for Money' },
    { id: 2, key: 'true_to_description', title: 'True to Description' },
    { id: 3, key: 'product_quality', title: 'Product Quality' },
    { id: 4, key: 'shipping', title: 'Shipping' }
  ];
  if (!reviewItems.value.length) return [];
  return aspects
    .map(aspect => {
      const values = reviewItems.value
        .map(review => Number(review[aspect.key] || 0))
        .filter(value => value > 0);
      const average = values.length
        ? values.reduce((total, value) => total + value, 0) / values.length
        : 0;
      return {
        id: aspect.id,
        title: aspect.title,
        value: Math.round(average * 10) / 10
      };
    })
    .filter(aspect => aspect.value > 0);
});
</script>
