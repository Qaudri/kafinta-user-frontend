import { computed, ref } from 'vue'
import { useCustomFetch } from '~/composables/useCustomFetch'

export interface AppNotification {
  id: number
  type?: string
  title?: string
  message?: string
  is_read?: boolean
  is_unread?: boolean
  read_at?: string | null
  created_at?: string
  time_ago?: string
  [key: string]: any
}

// Shared across every menu instance so the badge and panel stay in sync.
const notifications = ref<AppNotification[]>([])
const unreadCount = ref(0)
const isLoading = ref(false)
const error = ref('')

let pollTimer: ReturnType<typeof setInterval> | null = null

const POLL_INTERVAL = 60_000

export function useNotifications() {
  const hasUnread = computed(() => unreadCount.value > 0)

  async function fetchNotifications(options: { unreadOnly?: boolean; perPage?: number } = {}) {
    isLoading.value = true
    error.value = ''
    try {
      const query = new URLSearchParams()
      query.set('per_page', String(options.perPage ?? 20))
      if (options.unreadOnly) query.set('unread_only', '1')

      const response = await useCustomFetch(`/api/sellers/notifications?${query.toString()}`, {
        method: 'GET',
        suppressAuthError: true
      })
      const data = response?.data ?? {}
      notifications.value = Array.isArray(data.notifications) ? data.notifications : []
      if (typeof data.unread_count === 'number') {
        unreadCount.value = data.unread_count
      }
    } catch (err: any) {
      error.value = err?.data?.message || err?.message || 'Unable to load notifications.'
    } finally {
      isLoading.value = false
    }
  }

  async function fetchUnreadCount() {
    try {
      const response = await useCustomFetch('/api/sellers/notifications/unread-count', {
        method: 'GET',
        suppressAuthError: true
      })
      const count = response?.data?.unread_count
      if (typeof count === 'number') {
        unreadCount.value = count
      }
    } catch {
      // Keep the last known count; this runs on a timer.
    }
  }

  async function markRead(id: number) {
    const item = notifications.value.find(notification => notification.id === id)
    const wasUnread = item ? !item.is_read : false
    try {
      await useCustomFetch(`/api/sellers/notifications/${id}/read`, {
        method: 'POST',
        suppressAuthError: true
      })
      if (item) item.is_read = true
      if (wasUnread) unreadCount.value = Math.max(0, unreadCount.value - 1)
    } catch (err: any) {
      error.value = err?.data?.message || err?.message || 'Unable to update the notification.'
    }
  }

  async function markAllRead() {
    try {
      await useCustomFetch('/api/sellers/notifications/mark-all-read', {
        method: 'POST',
        suppressAuthError: true
      })
      notifications.value = notifications.value.map(notification => ({ ...notification, is_read: true }))
      unreadCount.value = 0
    } catch (err: any) {
      error.value = err?.data?.message || err?.message || 'Unable to mark notifications as read.'
    }
  }

  async function removeNotification(id: number) {
    const item = notifications.value.find(notification => notification.id === id)
    const wasUnread = item ? !item.is_read : false
    try {
      await useCustomFetch(`/api/sellers/notifications/${id}`, {
        method: 'DELETE',
        suppressAuthError: true
      })
      notifications.value = notifications.value.filter(notification => notification.id !== id)
      if (wasUnread) unreadCount.value = Math.max(0, unreadCount.value - 1)
    } catch (err: any) {
      error.value = err?.data?.message || err?.message || 'Unable to delete the notification.'
    }
  }

  function startPolling(interval = POLL_INTERVAL) {
    if (pollTimer) return
    pollTimer = setInterval(fetchUnreadCount, interval)
  }

  function stopPolling() {
    if (!pollTimer) return
    clearInterval(pollTimer)
    pollTimer = null
  }

  function reset() {
    notifications.value = []
    unreadCount.value = 0
    error.value = ''
  }

  return {
    notifications,
    unreadCount,
    hasUnread,
    isLoading,
    error,
    fetchNotifications,
    fetchUnreadCount,
    markRead,
    markAllRead,
    removeNotification,
    startPolling,
    stopPolling,
    reset
  }
}
