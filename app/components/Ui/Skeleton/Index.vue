<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  width?: string | number
  height?: string | number
  shape?: 'rectangle' | 'circle'
}>(), {
  width: '100%',
  height: '1rem',
  shape: 'rectangle'
})

const skeletonStyles = computed(() => {
  const w = typeof props.width === 'number' ? `${props.width}px` : props.width
  const h = typeof props.height === 'number' ? `${props.height}px` : props.height

  if (props.shape === 'circle') {
    return {
      width: w,
      height: w
    }
  }

  return {
    width: w,
    height: h
  }
})
</script>

<template>
  <div
    :style="skeletonStyles"
    class="bg-surface-muted animate-pulse transition-colors duration-fast"
    :class="shape === 'circle' ? 'rounded-full' : 'rounded-ui'"
  />
</template>
