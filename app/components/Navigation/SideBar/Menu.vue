<script setup lang="ts">
import { computed } from 'vue'
import type { UiIconName } from '~/components/Ui/Icon.vue'

const props = withDefaults(defineProps<{
  menuText?: string
  menu_text?: string
  icon?: UiIconName
  isActive?: boolean
  is_active?: boolean
  isSeller?: boolean
  disabled?: boolean
  to?: string | Record<string, any>
}>(), {
  menuText: '',
  menu_text: '',
  icon: undefined,
  isActive: false,
  is_active: false,
  isSeller: true,
  disabled: false,
  to: undefined
})

const label = computed(() => props.menuText || props.menu_text)
const active = computed(() => props.isActive || props.is_active)
const isDisabled = computed(() => props.disabled || (!props.isSeller && label.value !== 'Onboarding'))

const itemClasses = computed(() => {
  if (isDisabled.value) {
    return 'cursor-not-allowed opacity-50 text-content-muted pointer-events-none'
  }
  if (active.value) {
    return 'bg-brand/15 text-brand font-medium'
  }
  return 'text-content-muted hover:bg-surface-muted hover:text-content'
})

const iconClasses = computed(() => {
  if (isDisabled.value) return 'text-content-muted'
  if (active.value) return 'text-brand'
  return 'text-content-muted group-hover:text-content'
})
</script>

<template>
  <NuxtLink
    v-if="to && !isDisabled"
    :to="to"
    :class="itemClasses"
    class="group flex w-full min-h-11 items-center gap-3 rounded-ui px-3 py-2.5 text-sm transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
    :aria-current="active ? 'page' : undefined"
  >
    <UiIcon v-if="icon" :name="icon" size="sm" :class="iconClasses" class="shrink-0 transition-colors duration-fast" />
    <span v-else :class="iconClasses" class="flex h-5 w-5 shrink-0 items-center justify-center">
      <slot />
    </span>
    <span class="truncate">{{ label }}</span>
  </NuxtLink>

  <div
    v-else
    :class="itemClasses"
    class="group flex w-full min-h-11 items-center gap-3 rounded-ui px-3 py-2.5 text-sm transition-colors duration-fast"
    :aria-disabled="isDisabled || undefined"
  >
    <UiIcon v-if="icon" :name="icon" size="sm" :class="iconClasses" class="shrink-0 transition-colors duration-fast" />
    <span v-else :class="iconClasses" class="flex h-5 w-5 shrink-0 items-center justify-center">
      <slot />
    </span>
    <span class="truncate">{{ label }}</span>
  </div>
</template>
