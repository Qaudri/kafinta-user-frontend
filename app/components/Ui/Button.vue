<script setup lang="ts">
import { computed, useAttrs } from 'vue'

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'plain' | 'tertiary' | 'danger' | 'solid-dark' | 'hero'
type ButtonSize = 'sm' | 'md' | 'lg'
type ButtonAlign = 'center' | 'start' | 'between'

const props = withDefaults(defineProps<{
  variant?: ButtonVariant
  size?: ButtonSize
  align?: ButtonAlign
  loading?: boolean
  disabled?: boolean
  loadingText?: string
  type?: 'button' | 'submit' | 'reset'
  to?: string | Record<string, any>
}>(), {
  variant: 'primary',
  size: 'md',
  align: 'center',
  loading: false,
  disabled: false,
  loadingText: 'Loading...',
  type: 'button',
  to: undefined
})

const attrs = useAttrs()
const inactive = computed(() => props.disabled || props.loading)

const classes = computed(() => {
  const sizeClasses: Record<ButtonSize, string> = {
    sm: 'min-h-9 px-3 py-1.5 text-xs',
    md: 'min-h-11 px-4 py-2.5 text-sm',
    lg: 'min-h-12 px-6 py-3 text-base'
  }

  const variantClasses: Record<ButtonVariant, string> = {
    primary: 'border border-brand bg-brand text-brand-foreground hover:brightness-95 focus-visible:ring-brand',
    secondary: 'border border-ui-border bg-surface-muted text-content hover:bg-surface hover:border-ui-border-strong focus-visible:ring-brand',
    outline: 'border border-ui-border bg-transparent text-content hover:border-brand hover:text-brand hover:bg-surface-subtle focus-visible:ring-brand',
    ghost: 'border border-transparent bg-transparent text-content-muted hover:text-content hover:bg-surface-muted focus-visible:ring-brand',
    plain: 'border border-transparent bg-transparent text-content hover:text-brand focus-visible:ring-brand',
    tertiary: 'border border-transparent bg-transparent text-content hover:text-brand hover:bg-surface-muted focus-visible:ring-brand',
    danger: 'border border-status-danger-solid bg-status-danger-solid text-white hover:brightness-95 focus-visible:ring-status-danger',
    'solid-dark': 'border border-content bg-content text-surface hover:opacity-90 focus-visible:ring-brand',
    hero: 'border border-content bg-content text-surface hover:opacity-90 focus-visible:ring-brand'
  }

  const stateClasses = inactive.value
    ? 'cursor-not-allowed opacity-55'
    : ''

  const alignClasses: Record<ButtonAlign, string> = {
    center: 'justify-center',
    start: 'justify-start',
    between: 'justify-between'
  }

  return [
    'inline-flex items-center gap-2 rounded-ui font-medium outline-none',
    'transition-[color,background-color,border-color,box-shadow,opacity] duration-ui',
    'focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
    sizeClasses[props.size],
    variantClasses[props.variant],
    alignClasses[props.align],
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
