<template>
  <div class="flex items-baseline gap-2 text-content">
    <div class="relative flex" :aria-label="loading ? 'Loading rating' : `Rated ${rating || 0} out of 5`" role="img">
      <div class="flex text-content-muted" aria-hidden="true">
        <UiIcon v-for="star in 5" :key="`empty-${star}`" name="star" size="xs" class="[&>svg]:fill-current" />
      </div>
      <div v-if="!loading" class="absolute left-0 top-0 flex overflow-hidden whitespace-nowrap text-brand" :style="{ width: `${Math.min(Math.max(Number(rating || 0), 0), 5) * 20}%` }" aria-hidden="true">
        <UiIcon v-for="star in 5" :key="`filled-${star}`" name="star" size="xs" class="[&>svg]:fill-current" />
      </div>
    </div>
    <span v-if="!loading && rating" class="text-xs text-content-muted">({{ rating }})</span>
  </div>
</template>
<script setup lang="ts">
defineProps({
  loading: Boolean,
  rating: Number
})
</script>