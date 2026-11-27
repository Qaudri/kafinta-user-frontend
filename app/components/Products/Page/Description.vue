<template>
  <section class="rounded-ui border border-ui-border bg-surface p-5 sm:p-6">
    <template v-if="isLoading">
      <UiSkeleton height="2rem" class="mb-3 w-1/2" />
      <UiSkeleton height="1rem" class="mb-1" v-for="i in 8" :key="i" />
    </template>
    <template v-else>
      <h2 class="text-lg font-semibold text-content">Product description</h2>
      <p class="mt-3 whitespace-pre-line text-sm leading-7 text-content-muted">{{ product?.description || 'N/A' }}</p>
    </template>
  </section>
</template>
<script setup>
const props = defineProps({
  product: Object,
  isLoading: Boolean
});
</script>