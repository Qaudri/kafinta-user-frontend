<script setup lang="ts">
import { computed, useAttrs } from 'vue'

type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'danger' | 'hero'
type ButtonSize = 'sm' | 'md' | 'lg'

const props = withDefaults(defineProps<{
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  disabled?: boolean
  loadingText?: string
  type?: 'button' | 'submit' | 'reset'
  to?: string | Record<string, any>
}>(), {
  variant: 'primary',
  size: 'md',
  loading: false,
  disabled: false,
  loadingText: 'Loading...',
  type: 'button',
  to: undefined
})

const attrs = useAttrs()
const inactive = computed(() => props.disabled || props.loading)

const classes = computed(() => {
  const sizeClasses = {
    sm: 'min-h-10 px-3 py-2 text-sm',
    md: 'min-h-11 px-4 py-3 text-sm',
    lg: 'min-h-12 px-5 py-3 text-base'
  }

  const variantClasses: Record<ButtonVariant, string> = {
    primary: 'border border-brand bg-brand text-brand-foreground hover:brightness-95 focus-visible:ring-brand',
    secondary: 'border border-ui-border bg-transparent text-content hover:border-brand hover:text-brand focus-visible:ring-brand',
    tertiary: 'border border-transparent bg-transparent text-content hover:text-brand hover:bg-surface-muted focus-visible:ring-brand',
    danger: 'border border-status-danger bg-status-danger text-white hover:brightness-95 focus-visible:ring-status-danger',
    hero: 'border border-white bg-white text-secondary hover:border-primary hover:bg-white hover:text-secondary focus-visible:ring-brand'
  }

  const stateClasses = inactive.value
    ? 'cursor-not-allowed opacity-55'
    : ''

  return [
    'inline-flex items-center justify-center gap-2 rounded-ui font-medium outline-none',
    'transition-[color,background-color,border-color,box-shadow,opacity] duration-ui',
    'focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
    sizeClasses[props.size],
    variantClasses[props.variant],
    stateClasses
  ]
})
</script>

<template>
  <NuxtLink
    v-if="to"
    :to="to"
    :class="[classes, attrs.class]"
    :aria-disabled="inactive || undefined"
  >
    <UiIcon v-if="loading" name="loader" size="sm" class="animate-spin" />
    <slot v-if="!loading" />
    <span v-else>{{ loadingText }}</span>
  </NuxtLink>
  <button
    v-else
    :type="type"
    :class="[classes, attrs.class]"
    :disabled="inactive"
    :aria-busy="loading || undefined"
  >
    <UiIcon v-if="loading" name="loader" size="sm" class="animate-spin" />
    <slot v-if="!loading" />
    <span v-else>{{ loadingText }}</span>
  </button>
</template>
