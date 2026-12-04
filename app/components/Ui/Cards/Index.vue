<script setup lang="ts">
import { computed, ref } from 'vue'
import { resolveBackendAssetUrl } from '~/utils/assetUrl'

const props = withDefaults(defineProps<{
  src?: string
  title?: string
  alt?: string
  skeleton?: boolean
}>(), {
  src: '',
  title: '',
  alt: '',
  skeleton: false
})

const runtimeConfig = useRuntimeConfig()
const resolvedSrc = computed(() =>
  resolveBackendAssetUrl(props.src, runtimeConfig.public.base_url)
)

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
  <div
    v-if="skeleton"
    aria-hidden="true"
    class="flex h-full w-full flex-col rounded-ui border border-ui-border bg-surface p-3 sm:p-4"
  >
    <div class="mb-3 space-y-1">
      <UiSkeleton height="2rem" class="w-5/6" />
    </div>
    <div class="mt-auto aspect-[4/3] w-full overflow-hidden rounded-ui-sm">
      <UiSkeleton height="100%" class="h-full w-full" />
    </div>
  </div>
  <button
    v-else
    type="button"
    @click="$emit('clicked')"
    class="group flex h-full w-full cursor-pointer flex-col rounded-ui border border-ui-border bg-surface p-3 text-left text-content transition duration-ui hover:border-brand hover:shadow-ui-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:p-4"
  >
    <h3 class="mb-3 line-clamp-2 text-sm font-semibold text-content transition-colors duration-fast group-hover:text-brand sm:text-base">
      {{ title }}
    </h3>

    <div class="relative mt-auto aspect-[4/3] w-full overflow-hidden rounded-ui-sm bg-surface-muted">
      <img
        v-if="resolvedSrc && imageLoaded !== false"
        :src="resolvedSrc"
        class="h-full w-full object-cover transition-transform duration-ui group-hover:scale-105"
        :alt="alt || title"
        @error="handleImageError"
        @load="handleImageLoad"
      />
      <div
        v-else
        class="w-full h-full flex flex-col items-center justify-center gap-1.5 p-2 text-content-muted"
      >
        <UiIcon name="image" size="lg" />
        <span class="text-xs text-content-muted truncate max-w-full px-2">{{ alt || 'Image not available' }}</span>
      </div>
    </div>
  </button>
</template>
