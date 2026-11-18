<template>
  <NuxtLink v-if="url" :to="url"
    :class="linkClasses"
    class="min-h-10 px-4 rounded-ui border border-ui-border bg-surface text-content font-medium text-sm xl:text-base select-none outline-none focus-visible:ring-2 focus-visible:ring-brand"
    :style="isInactive ? '' : 'transition: color 500ms ease-in-out, border-color 500ms ease-in-out;'"
  >
    <span v-if="loading" class="inline-flex items-center gap-2">
      <UiIconsLoading class="w-5" />
      <span>{{ loadingText }}</span>
    </span>
    <slot v-else />
  </NuxtLink>
  <button v-else
    @click="handleClick"
    :class="buttonClasses"
    class="min-h-10 px-4 rounded-ui border border-ui-border bg-surface text-content font-medium text-sm xl:text-base select-none outline-none focus-visible:ring-2 focus-visible:ring-brand"
    :style="isInactive ? '' : 'transition: color 500ms ease-in-out, border-color 500ms ease-in-out;'"
    :disabled="isInactive"
  >
    <span v-if="loading" class="inline-flex items-center gap-2">
      <UiIconsLoading class="w-5" />
      <span>{{ loadingText }}</span>
    </span>
    <slot v-else />
  </button>
</template>
<script setup>
import { computed } from 'vue'

const props = defineProps({
  url: {
    type: Object,
    default: null
  },
  disabled: {
    type: Boolean,
    default: false
  },
  loading: {
    type: Boolean,
    default: false
  },
  loadingText: {
    type: String,
    default: 'Loading...'
  }
})

const emit = defineEmits(['clicked'])

const isInactive = computed(() => props.disabled || props.loading)

const handleClick = () => {
  if (!isInactive.value) {
    emit('clicked')
  }
}

const buttonClasses = computed(() => {
  if (isInactive.value) {
    return [
      // Disabled state - no transitions, no hover effects
      props.loading ? 'text-brand border-ui-border cursor-wait' : 'text-content-muted border-ui-border cursor-not-allowed'
    ].join(' ')
  }

  return [
    // Normal state with hover effects
    'text-content hover:text-brand border-ui-border hover:border-brand'
  ].join(' ')
})

const linkClasses = computed(() => {
  if (isInactive.value) {
    return [
      // Disabled state - no transitions, no hover effects
      props.loading ? 'text-brand border-ui-border cursor-wait pointer-events-none' : 'text-content-muted border-ui-border cursor-not-allowed pointer-events-none'
    ].join(' ')
  }

  return [
    // Normal state with hover effects
    'text-content hover:text-brand border-ui-border hover:border-brand'
  ].join(' ')
})
</script>