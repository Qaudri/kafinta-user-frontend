<script setup lang="ts">
import { computed } from 'vue'

type ResponseStatus = 'error' | 'success' | 'warning' | 'loading'

const responseStyles: Record<ResponseStatus, {
  icon: 'close' | 'check' | 'triangle-alert' | 'loader'
  halo: string
  iconBackground: string
  iconForeground: string
}> = {
  error: {
    icon: 'close',
    halo: 'border border-status-danger/20 bg-status-danger/10',
    iconBackground: 'bg-status-danger-solid',
    iconForeground: 'text-white'
  },
  success: {
    icon: 'check',
    halo: 'border border-status-success/20 bg-status-success/10',
    iconBackground: 'bg-status-success-solid',
    iconForeground: 'text-white'
  },
  warning: {
    icon: 'triangle-alert',
    halo: 'border border-status-warning/20 bg-status-warning/10',
    iconBackground: 'bg-status-warning-solid',
    iconForeground: 'text-white'
  },
  loading: {
    icon: 'loader',
    halo: 'border border-brand/20 bg-brand/10',
    iconBackground: 'bg-brand',
    iconForeground: 'text-white'
  }
}

const props = withDefaults(defineProps<{
  status: ResponseStatus
  title: string
  description?: string
  actionLabel?: string
}>(), {
  description: undefined,
  actionLabel: undefined
})

const emit = defineEmits<{
  (event: 'action'): void
}>()

const isError = computed(() => props.status === 'error')
const statusStyle = computed(() => responseStyles[props.status])
</script>

<template>
  <article
    :role="isError ? 'alert' : 'status'"
    :aria-live="isError ? 'assertive' : 'polite'"
    :aria-busy="status === 'loading' || undefined"
    class="mx-auto w-full max-w-md rounded-ui border border-ui-border bg-surface p-8 text-center text-content"
  >
    <div
      class="mx-auto mb-8 flex h-32 w-32 items-center justify-center rounded-full"
      :class="statusStyle.halo"
      aria-hidden="true"
    >
      <span
        class="flex h-20 w-20 items-center justify-center rounded-full"
        :class="[statusStyle.iconBackground, statusStyle.iconForeground]"
      >
        <UiIcon
          :name="statusStyle.icon"
          size="lg"
          :stroke-width="2.5"
          :class="status === 'loading' ? 'animate-spin motion-reduce:animate-none' : ''"
        />
      </span>
    </div>

    <h2 class="text-xl font-semibold text-content">
      {{ title }}
    </h2>
    <p v-if="description" class="mt-2 text-sm text-content-muted">
      {{ description }}
    </p>

    <UiButton
      v-if="actionLabel && status !== 'loading'"
      variant="outline"
      class="mt-8 w-full"
      @click="emit('action')"
    >
      {{ actionLabel }}
    </UiButton>
  </article>
</template>
