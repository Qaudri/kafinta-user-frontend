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
      class="absolute right-0 z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-ui border border-ui-border bg-surface shadow-ui-elevated"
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

      <NotificationsList />
    </div>
  </div>
</template>
<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const {
  unreadCount,
  fetchNotifications,
  fetchUnreadCount,
  markAllRead,
  startPolling,
  stopPolling
} = useNotifications()

const rootRef = ref(null)
const isOpen = ref(false)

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
