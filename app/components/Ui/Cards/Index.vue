<script setup lang="ts">
import { ref } from 'vue'

withDefaults(defineProps<{
  src?: string
  title?: string
  alt?: string
}>(), {
  src: '',
  title: '',
  alt: ''
})

defineEmits<{
  (e: 'clicked'): void
}>()

const imageLoaded = ref<boolean | null>(null)

function handleImageError() {
  imageLoaded.value = false
}

function handleImageLoad() {
  imageLoaded.value = true
}
</script>

<template>
  <button
    type="button"
    @click="$emit('clicked')"
    class="cursor-pointer group rounded-ui p-4 h-full bg-surface border border-ui-border hover:border-brand hover:shadow-ui-subtle text-content w-full transition-[border-color,box-shadow] duration-ui flex flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
  >
    <h3 class="text-sm font-semibold text-content group-hover:text-brand transition-colors duration-fast mb-3 line-clamp-2">
      {{ title }}
    </h3>

    <div class="relative w-full aspect-[4/3] rounded-ui-sm overflow-hidden bg-surface-muted mt-auto">
      <img
        v-if="src && imageLoaded !== false"
        :src="src"
        class="w-full h-full object-cover transition-transform duration-ui group-hover:scale-105"
        :alt="alt || title"
        @error="handleImageError"
        @load="handleImageLoad"
      />
      <div
        v-else
        class="w-full h-full flex flex-col items-center justify-center gap-1.5 p-2 text-content-muted"
      >
        <UiIcon name="camera" size="lg" />
        <span class="text-xs text-content-muted truncate max-w-full px-2">{{ alt || 'Image not available' }}</span>
      </div>
    </div>
  </button>
</template>
