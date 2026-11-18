import { computed, readonly, ref, watch } from 'vue'

export type ThemePreference = 'system' | 'light' | 'dark'

const preference = ref<ThemePreference>('system')
const resolvedTheme = ref<'light' | 'dark'>('light')
let mediaQuery: MediaQueryList | null = null

function getStoredPreference(): ThemePreference {
  if (!import.meta.client) return 'system'

  const stored = localStorage.getItem('kafinta-theme')
  return stored === 'light' || stored === 'dark' || stored === 'system'
    ? stored
    : 'system'
}

function resolveTheme(): 'light' | 'dark' {
  if (preference.value === 'light' || preference.value === 'dark') {
    return preference.value
  }

  return import.meta.client && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

function applyTheme() {
  const nextTheme = resolveTheme()
  resolvedTheme.value = nextTheme

  if (import.meta.client) {
    document.documentElement.classList.toggle('dark', nextTheme === 'dark')
    document.documentElement.style.colorScheme = nextTheme
  }
}

function setPreference(nextPreference: ThemePreference) {
  preference.value = nextPreference

  if (import.meta.client) {
    if (nextPreference === 'system') {
      localStorage.removeItem('kafinta-theme')
    } else {
      localStorage.setItem('kafinta-theme', nextPreference)
    }
  }
}

function initializeTheme() {
  if (!import.meta.client) return

  preference.value = getStoredPreference()
  applyTheme()

  if (!mediaQuery) {
    mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    mediaQuery.addEventListener('change', applyTheme)
  }
}

export function useTheme() {
  if (import.meta.client && preference.value === 'system' && !mediaQuery) {
    initializeTheme()
  }

  watch(preference, applyTheme)

  return {
    preference: readonly(preference),
    resolvedTheme: readonly(resolvedTheme),
    isDark: computed(() => resolvedTheme.value === 'dark'),
    setPreference,
    initializeTheme
  }
}
