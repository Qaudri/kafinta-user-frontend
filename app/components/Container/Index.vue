<script setup lang="ts">
withDefaults(defineProps<{
  addTopBottomPadding?: boolean
}>(), {
  addTopBottomPadding: true
})
</script>

<template>
  <div
    class="max-w-page mx-auto px-4 sm:px-6 lg:px-8 w-full"
    :class="[addTopBottomPadding ? 'py-10 lg:py-16' : '']"
  >
    <slot />
  </div>
</template>
