<script setup lang="ts">
import { useTheme, type ThemePreference } from '~/composables/useTheme'

const { preference, setPreference } = useTheme()

const options: Array<{
  value: ThemePreference
  label: string
  icon: 'system' | 'sun' | 'moon'
}> = [
  { value: 'system', label: 'System', icon: 'system' },
  { value: 'light', label: 'Light', icon: 'sun' },
  { value: 'dark', label: 'Dark', icon: 'moon' }
]
</script>

<template>
  <fieldset class="grid gap-2 sm:grid-cols-3" aria-label="Theme preference">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="flex min-h-11 items-center justify-center gap-2 rounded-ui border px-4 py-2 text-sm font-medium transition-colors duration-ui focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      :class="preference === option.value
        ? 'border-brand bg-brand text-brand-foreground'
        : 'border-ui-border bg-surface text-content hover:bg-surface-muted'"
      :aria-pressed="preference === option.value"
      @click="setPreference(option.value)"
    >
      <UiIcon :name="option.icon" size="sm" />
      <span>{{ option.label }}</span>
    </button>
  </fieldset>
</template>
