<template>
  <NuxtLink
    :to="to"
    class="flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 text-sm font-medium"
    :class="[
      isActive
        ? 'bg-primary text-white'
        : 'text-secondary hover:bg-accent-100'
    ]"
    :aria-current="isActive ? 'page' : undefined"
  >
    <UiIcon v-if="icon" :name="icon" size="sm" />
    <span>{{ label }}</span>
  </NuxtLink>
</template>

<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import type { UiIconName } from '~/components/Ui/Icon.vue'

defineProps<{
  to: RouteLocationRaw
  label: string
  isActive?: boolean
  icon?: UiIconName
}>()
</script>

