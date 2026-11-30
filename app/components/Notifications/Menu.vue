<template>
  <div ref="rootRef" class="relative">
    <button
      type="button"
      class="relative inline-flex h-10 w-10 items-center justify-center rounded-ui text-content-muted transition-colors duration-fast hover:bg-surface-muted hover:text-content focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      :aria-label="unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'"
      :aria-expanded="isOpen"
      aria-haspopup="dialog"
      @click="toggle"
    >
      <UiIcon name="bell" size="sm" />
      <span
        v-if="unreadCount > 0"
        class="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-status-danger-solid px-1 text-[10px] font-semibold leading-none text-white"
      >
        {{ unreadCount > 9 ? '9+' : unreadCount }}
      </span>
    </button>

    <div
      v-if="isOpen"
      class="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-ui border border-ui-border bg-surface shadow-ui-elevated"
      role="dialog"
      aria-label="Notifications"
      @keydown.esc="close"
    >
      <div class="flex items-center justify-between border-b border-ui-border px-4 py-3">
        <p class="text-sm font-semibold text-content">Notifications</p>
        <button
          v-if="unreadCount > 0"
          type="button"
          class="rounded-ui-sm px-1 text-xs font-medium text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          @click="markAllRead"
        >
          Mark all read
        </button>
      </div>

      <div v-if="isLoading" class="space-y-3 p-4">
        <UiSkeleton height="2.5rem" />
        <UiSkeleton height="2.5rem" />
        <UiSkeleton height="2.5rem" />
      </div>

      <p v-else-if="error" class="px-4 py-6 text-center text-sm text-status-danger">{{ error }}</p>

      <div v-else-if="notifications.length" class="max-h-80 divide-y divide-ui-border overflow-y-auto">
        <div
          v-for="item in notifications"
          :key="item.id"
          class="flex gap-3 px-4 py-3"
          :class="item.is_read ? '' : 'bg-surface-muted/60'"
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
              v-if="!item.is_read"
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
    </div>
  </div>
</template>
<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const {
  notifications,
  unreadCount,
  isLoading,
  error,
  fetchNotifications,
  fetchUnreadCount,
  markRead,
  markAllRead,
  removeNotification,
  startPolling,
  stopPolling
} = useNotifications()

const rootRef = ref(null)
const isOpen = ref(false)

const ICONS = {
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

function iconFor(type) {
  return ICONS[type] || 'bell'
}

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString() : ''
}

function toggle() {
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    fetchNotifications()
  }
}

function close() {
  isOpen.value = false
}

function onClickOutside(event) {
  if (rootRef.value && !rootRef.value.contains(event.target)) {
    close()
  }
}

onMounted(() => {
  fetchUnreadCount()
  startPolling()
  document.addEventListener('click', onClickOutside)
})

onBeforeUnmount(() => {
  stopPolling()
  document.removeEventListener('click', onClickOutside)
})
</script>
