<script setup lang="ts">
withDefaults(defineProps<{
  addTopBottomPadding?: boolean
  wide?: boolean
}>(), {
  addTopBottomPadding: true,
  wide: false
})
</script>

<template>
  <div
    class="mx-auto w-full px-4 sm:px-6 lg:px-8"
    :class="[
      wide ? 'max-w-screen-2xl' : 'max-w-page',
      addTopBottomPadding ? 'py-10 lg:py-16' : ''
    ]"
  >
    <slot />
  </div>
</template>
