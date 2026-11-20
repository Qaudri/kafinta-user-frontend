<script setup lang="ts">
import { computed } from 'vue'

type BadgeSeverity = 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'danger' | 'contrast'
type BadgeSize = 'small' | 'normal' | 'large'

const props = withDefaults(defineProps<{
  value?: string | number | null
  severity?: BadgeSeverity
  size?: BadgeSize
}>(), {
  value: null,
  severity: 'primary',
  size: 'normal'
})

const severityClasses: Record<BadgeSeverity, string> = {
  primary: 'bg-brand/15 text-brand border border-brand/30',
  secondary: 'bg-surface-muted text-content border border-ui-border',
  success: 'bg-status-success/15 text-status-success border border-status-success/30',
  info: 'bg-status-info/15 text-status-info border border-status-info/30',
  warning: 'bg-status-warning/15 text-status-warning border border-status-warning/30',
  danger: 'bg-status-danger/15 text-status-danger border border-status-danger/30',
  contrast: 'bg-content text-surface border border-content'
}

const sizeClasses: Record<BadgeSize, string> = {
  small: 'text-[10px] px-1.5 py-0.5 min-w-[1rem] h-4',
  normal: 'text-xs px-2 py-0.5 min-w-[1.25rem] h-5',
  large: 'text-sm px-2.5 py-1 min-w-[1.5rem] h-6'
}

const classes = computed(() => [
  'inline-flex items-center justify-center font-medium text-center rounded-full leading-none',
  severityClasses[props.severity],
  sizeClasses[props.size]
].filter(Boolean).join(' '))
</script>

<template>
  <span :class="classes">
    <slot>{{ value }}</slot>
  </span>
</template>
