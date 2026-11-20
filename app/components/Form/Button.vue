<script setup lang="ts">
type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'solid-dark'
type ButtonSize = 'sm' | 'md' | 'lg'

withDefaults(defineProps<{
  loading?: boolean
  disabled?: boolean
  loadingText?: string
  type?: 'button' | 'submit' | 'reset'
  variant?: ButtonVariant
  size?: ButtonSize
}>(), {
  loading: false,
  disabled: false,
  loadingText: 'Authenticating',
  type: 'submit',
  variant: 'primary',
  size: 'md'
})
</script>

<template>
  <UiButton
    :type="type"
    :variant="variant"
    :size="size"
    :loading="loading"
    :disabled="disabled"
    :loading-text="loadingText"
    class="w-full"
  >
    <slot />
  </UiButton>
</template>
