<template>
  <article class="grid gap-3">
    <div class="flex gap-2" :aria-label="`Rated ${review} out of 5`">
      <ProductsReviewStars :review="review" />
    </div>
    <p class="text-sm leading-6 text-content">{{ text }}</p>
    <div class="flex flex-wrap items-center justify-between gap-2">
      <p class="text-xs text-content-muted">{{ date }} by {{ reviewer }}</p>
      <div class="flex items-center gap-1.5 text-status-success">
        <UiIcon name="circle-check" size="xs" />
        <span class="text-xs font-medium">Verified purchase</span>
      </div>
    </div>
  </article>
</template>
<script>
export default {
  props: {
    review: {
      type: Number,
      default: 2.3
    },
    text: {
      type: String,
      default: 'Example text'
    },
    reviewer: {
      type: String,
      default: 'reviewer'
    },
    date: {
      type: String,
      default: `${new Date().toLocaleDateString()}`
    }
  }
}
</script>