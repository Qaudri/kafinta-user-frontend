<script setup lang="ts">
import type { UiIconName } from '~/components/Ui/Icon.vue'
import { isNotificationRead } from '~/composables/useNotifications'

withDefaults(defineProps<{
  maxHeightClass?: string
}>(), {
  maxHeightClass: 'max-h-80'
})

const {
  notifications,
  isLoading,
  error,
  markRead,
  removeNotification
} = useNotifications()

const ICONS: Record<string, UiIconName> = {
  order: 'orders',
  order_placed: 'orders',
  order_status: 'orders',
  product: 'package',
  product_approved: 'package',
  product_denied: 'triangle-alert',
  low_stock: 'package',
  out_of_stock: 'package',
  review: 'star',
  cart: 'cart',
  cart_abandoned: 'cart'
}

function iconFor(type?: string): UiIconName {
  return (type && ICONS[type]) || 'bell'
}

function formatDate(value?: string) {
  return value ? new Date(value).toLocaleDateString() : ''
}
</script>

<template>
  <div v-if="isLoading" class="space-y-3 p-4">
    <UiSkeleton height="2.5rem" />
    <UiSkeleton height="2.5rem" />
    <UiSkeleton height="2.5rem" />
  </div>

  <p v-else-if="error" class="px-4 py-6 text-center text-sm text-status-danger">{{ error }}</p>

  <div v-else-if="notifications.length" :class="maxHeightClass" class="divide-y divide-ui-border overflow-y-auto">
    <div
      v-for="item in notifications"
      :key="item.id"
      class="flex gap-3 px-4 py-3"
      :class="isNotificationRead(item) ? '' : 'bg-surface-muted/60'"
    >
      <div class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
        <UiIcon :name="iconFor(item.type)" size="sm" />
      </div>

      <div class="min-w-0 flex-1">
        <p class="text-sm font-medium text-content">{{ item.title || 'Notification' }}</p>
        <p v-if="item.message" class="mt-0.5 text-xs text-content-muted">{{ item.message }}</p>
        <p class="mt-1 text-[11px] text-content-muted">{{ item.time_ago || formatDate(item.created_at) }}</p>
      </div>

      <div class="flex flex-col gap-1">
        <button
          v-if="!isNotificationRead(item)"
          type="button"
          class="rounded-ui-sm p-1 text-content-muted transition-colors duration-fast hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          aria-label="Mark as read"
          @click="markRead(item.id)"
        >
          <UiIcon name="check" size="xs" />
        </button>
        <button
          type="button"
          class="rounded-ui-sm p-1 text-content-muted transition-colors duration-fast hover:text-status-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          aria-label="Delete notification"
          @click="removeNotification(item.id)"
        >
          <UiIcon name="delete" size="xs" />
        </button>
      </div>
    </div>
  </div>

  <p v-else class="px-4 py-8 text-center text-sm text-content-muted">You have no notifications yet.</p>
</template>
