<script setup lang="ts">
import { useTheme, type ThemePreference } from '~/composables/useTheme'

const { preference, setPreference } = useTheme()

const icons: Record<ThemePreference, 'system' | 'sun' | 'moon'> = {
  system: 'system',
  light: 'sun',
  dark: 'moon'
}

function cycleTheme() {
  const next: Record<ThemePreference, ThemePreference> = {
    system: 'light',
    light: 'dark',
    dark: 'system'
  }
  setPreference(next[preference.value])
}
</script>

<template>
  <button
    type="button"
    class="inline-flex h-11 w-11 items-center justify-center rounded-ui border border-ui-border bg-surface p-0 text-content transition-colors duration-ui hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
    :aria-label="`Theme: ${preference}. Activate to use the next theme.`"
    :title="`Theme: ${preference}`"
    @click="cycleTheme"
  >
    <UiIcon :name="icons[preference]" size="sm" />
  </button>
</template>
