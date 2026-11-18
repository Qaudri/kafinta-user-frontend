<template>
  <NuxtLink v-if="url" :to="url"
    :class="linkClasses"
    class="min-h-10 py-2 px-4 rounded-ui font-medium text-sm xl:text-base select-none outline-none focus-visible:ring-2 focus-visible:ring-brand"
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
    class="min-h-10 py-2 px-4 rounded-ui font-medium text-sm xl:text-base select-none outline-none focus-visible:ring-2 focus-visible:ring-brand"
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
  variant: {
    type: String,
    default: 'outline',
    validator: (value) => ['outline', 'ghost', 'plain'].includes(value)
  },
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

  const variants = {
    outline: 'text-content border border-ui-border bg-transparent hover:text-brand hover:border-brand',
    ghost: 'text-content border border-transparent bg-surface-muted hover:text-brand',
    plain: 'text-content border border-transparent bg-transparent hover:text-brand'
  }

  return [
    // Normal state with hover effects
    variants[props.variant] || variants.outline
  ].join(' ')
})

const linkClasses = computed(() => {
  if (isInactive.value) {
    return [
      // Disabled state - no transitions, no hover effects
      props.loading ? 'text-brand border-ui-border cursor-wait pointer-events-none' : 'text-content-muted border-ui-border cursor-not-allowed pointer-events-none'
    ].join(' ')
  }

  const variants = {
    outline: 'text-content border border-ui-border bg-transparent hover:text-brand hover:border-brand',
    ghost: 'text-content border border-transparent bg-surface-muted hover:text-brand',
    plain: 'text-content border border-transparent bg-transparent hover:text-brand'
  }

  return [
    // Normal state with hover effects
    variants[props.variant] || variants.outline
  ].join(' ')
})
</script>