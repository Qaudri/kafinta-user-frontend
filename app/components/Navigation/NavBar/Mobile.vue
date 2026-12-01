<template>
  <div :class="menu_revealed ? 'translate-x-0' : '-translate-x-full'" class="z-100 w-full overflow-y-scroll fixed h-screen left-0 top-[67px] duration-150 ease-in-out bg-surface md:hidden px-6 py-5">
    <div class="py-3">
      <!-- Unauthenticated User Menu -->
      <ul v-if="!signedIn" class="flex flex-col gap-3">
        <li v-if="showMarketplaceLink">
          <UiButton to="/marketplace/" variant="plain">Marketplace</UiButton>
        </li>
        <li>
          <UiButton to="/auth/login" variant="plain">Sign In</UiButton>
        </li>
        <li>
          <UiButton variant="primary" :to="{name: 'auth-signup'}">Sign Up</UiButton>
        </li>
      </ul>

      <!-- Authenticated User Menu -->
      <ul v-if="signedIn" class="flex flex-col gap-3">
        <!-- Role switching -->
        <li v-if="isSeller && showRoleSwitch">
          <UiButton
            variant="tertiary"
            align="start"
            class="w-full"
            @click="$router.push({name: 'username-selling-dashboard', params: {username}})"
          >
            Switch to Selling
          </UiButton>
        </li>

        <!-- Optional features -->
        <!-- Notifications -->
        <li>
          <UiButton
            variant="tertiary"
            align="between"
            class="w-full"
            :aria-expanded="notificationsOpen"
            @click="toggleNotifications"
          >
            <span class="flex items-center gap-2">
              <UiIcon name="bell" size="sm" />
              <span>Notifications</span>
            </span>
            <span class="flex items-center gap-2">
              <UiBadge
                v-if="displayUnreadCount > 0"
                :value="displayUnreadCount > 9 ? '9+' : displayUnreadCount"
                severity="danger"
                size="small"
              />
              <UiIcon
                name="chevron-down"
                size="xs"
                class="transition-transform duration-ui"
                :class="{ 'rotate-180': notificationsOpen }"
              />
            </span>
          </UiButton>

          <div
            v-if="notificationsOpen"
            class="mt-2 overflow-hidden rounded-ui border border-ui-border bg-surface-subtle"
          >
            <div v-if="unreadCount > 0" class="flex justify-end border-b border-ui-border px-3 py-2">
              <button
                type="button"
                class="rounded-ui-sm px-1 text-xs font-medium text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                @click="markAllRead"
              >
                Mark all read
              </button>
            </div>
            <NotificationsList max-height-class="max-h-72" />
          </div>
        </li>

        <!-- Common dashboard items -->
        <li>
          <UiButton variant="tertiary" align="start" class="w-full" :to="dashboardRoute">Dashboard</UiButton>
        </li>
        <li>
          <UiButton variant="tertiary" align="start" class="w-full" :to="{name: 'username-profile', params: {username}}">Profile</UiButton>
        </li>
        <li>
          <UiButton variant="tertiary" align="start" class="w-full" :to="{name: 'username-settings', params: {username}}">Settings</UiButton>
        </li>
        <li>
          <UiButton variant="tertiary" align="start" class="w-full" :to="{name: 'username-buying-dashboard', params: {username}}">Orders</UiButton>
        </li>

        <!-- Logout button -->
        <li>
          <UiButton variant="tertiary" align="start" class="w-full" @click="handleLogout">Log out</UiButton>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useAuthStore } from '~/stores/auth'
import { useAuthApi } from '~/composables/useAuthApi'
import { useAppToast } from '~/utils/toastify'

// Auth store
const authStore = useAuthStore()
const { unreadCount, fetchNotifications, markAllRead } = useNotifications()
const notificationsOpen = ref(false)

// Props with validation - only UI-related props remain
const props = defineProps({
  menu_revealed: {
    type: Boolean,
    default: false
  },
  showMarketplaceLink: {
    type: Boolean,
    default: true
  },
  showRoleSwitch: {
    type: Boolean,
    default: true
  },
  hasNotifications: {
    type: Boolean,
    default: false
  }
})

const displayUnreadCount = computed(() => {
  if (unreadCount.value > 0) return unreadCount.value
  return props.hasNotifications ? 1 : 0
})

function toggleNotifications() {
  notificationsOpen.value = !notificationsOpen.value
  if (notificationsOpen.value) {
    fetchNotifications()
  }
}

watch(() => props.menu_revealed, (isOpen) => {
  if (!isOpen) {
    notificationsOpen.value = false
  }
})

// Computed properties - directly from auth store
const signedIn = computed(() => authStore.isAuthenticated)
const username = computed(() => authStore.user?.username || 'user')
const isSeller = computed(() => authStore.isSeller)
// isCustomer - all authenticated users are customers by default, sellers get additional role after onboarding
const isCustomer = computed(() => authStore.isCustomer)

// Dashboard route based on user role - all users are customers by default
const dashboardRoute = computed(() => {
  if (isSeller.value) {
    return { name: 'username-selling-dashboard', params: { username: username.value } }
  } else {
    // All authenticated users are customers by default
    return { name: 'username-buying-dashboard', params: { username: username.value } }
  }
})

// This section previously contained auth status checking code
// Removed as part of cleanup

// Emit events
const emit = defineEmits(['logout'])

// Handle logout
async function handleLogout() {
  // Initialize toast and auth API
  const toast = useAppToast()
  const authApi = useAuthApi()

  try {
    // Show loading toast
    toast.info('Logging out', 'Please wait...')

    // Emit the logout event to parent component
    emit('logout')

    // Call logout using the auth API composable
    const response = await authApi.logout()

    if (response.status === 'success') {
      // Success toast - though this may not be seen due to page reload
      toast.success('Success', response.message || 'Logged out successfully')
    } else {
      // Error toast
      toast.error('Error', response.message || 'Failed to log out')
    }
  } catch (error) {
    // Show error toast
    toast.error('Error', 'An unexpected error occurred during logout')
  }
}
</script>