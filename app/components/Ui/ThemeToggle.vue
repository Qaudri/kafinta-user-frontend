<script setup lang="ts">
import { useTheme } from '~/composables/useTheme'

const { resolvedTheme, setPreference } = useTheme()

const icons = {
  light: 'sun',
  dark: 'moon'
} as const

function toggleTheme() {
  setPreference(resolvedTheme.value === 'dark' ? 'light' : 'dark')
}
</script>

<template>
  <button
    type="button"
    class="inline-flex h-11 w-11 items-center justify-center rounded-ui border border-ui-border bg-surface p-0 text-content transition-colors duration-ui hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
    :aria-label="`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`"
    :title="`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`"
    :aria-pressed="resolvedTheme === 'dark'"
    @click="toggleTheme"
  >
    <UiIcon :name="icons[resolvedTheme]" size="sm" />
  </button>
</template>
