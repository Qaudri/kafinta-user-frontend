<script setup lang="ts">
import { computed } from 'vue'

type BadgeSeverity = 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'danger' | 'contrast'
type BadgeSize = 'small' | 'normal' | 'large'
type BadgePosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'

const props = withDefaults(defineProps<{
  value?: string | number | null
  severity?: BadgeSeverity
  size?: BadgeSize
  position?: BadgePosition
}>(), {
  value: null,
  severity: 'primary',
  size: 'normal',
  position: 'top-right'
})

const visible = computed(() => props.value !== null && props.value !== undefined)

const positionClasses: Record<BadgePosition, string> = {
  'top-right': 'top-0 right-0 -translate-y-1/2 translate-x-1/2',
  'top-left': 'top-0 left-0 -translate-y-1/2 -translate-x-1/2',
  'bottom-right': 'bottom-0 right-0 translate-y-1/2 translate-x-1/2',
  'bottom-left': 'bottom-0 left-0 translate-y-1/2 -translate-x-1/2'
}
</script>

<template>
  <div class="relative inline-flex items-center">
    <slot />

    <UiBadge
      v-if="visible"
      :value="value"
      :severity="severity"
      :size="size"
      :class="['absolute z-10', positionClasses[position]]"
    >
      <slot name="badge">{{ value }}</slot>
    </UiBadge>
  </div>
</template>
