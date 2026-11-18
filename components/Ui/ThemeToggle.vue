<script setup lang="ts">
import { useTheme, type ThemePreference } from '~/composables/useTheme'

const props = withDefaults(defineProps<{
  compact?: boolean
}>(), {
  compact: false
})

const { preference, isDark, setPreference } = useTheme()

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
    class="inline-flex min-h-10 items-center justify-center gap-2 rounded-ui border border-ui-border bg-surface px-3 text-sm text-content shadow-ui-subtle transition-colors duration-ui hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
    :aria-label="`Theme: ${preference}. Activate to change theme.`"
    :title="`Theme: ${preference}`"
    @click="cycleTheme"
  >
    <UiIcon :name="preference === 'system' ? 'system' : isDark ? 'moon' : 'sun'" size="sm" />
    <span v-if="!props.compact" class="capitalize">{{ preference }}</span>
  </button>
</template>
