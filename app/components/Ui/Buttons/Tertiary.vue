<script setup lang="ts">
type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'tertiary' | 'danger' | 'solid-dark'
type ButtonSize = 'sm' | 'md' | 'lg'

withDefaults(defineProps<{
  url?: string | Record<string, any>
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  disabled?: boolean
  loadingText?: string
}>(), {
  url: undefined,
  variant: 'ghost',
  size: 'md',
  loading: false,
  disabled: false,
  loadingText: 'Loading...'
})

defineEmits<{
  (e: 'click', event: MouseEvent): void
}>()
</script>

<template>
  <UiButton
    :to="url"
    :variant="variant"
    :size="size"
    :loading="loading"
    :disabled="disabled"
    :loading-text="loadingText"
    @click="$emit('click', $event)"
  >
    <slot />
  </UiButton>
</template>
