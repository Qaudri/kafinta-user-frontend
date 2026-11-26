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
          <UiButtonsPrimary :url="{name: 'auth-signup'}">Sign Up</UiButtonsPrimary>
        </li>
      </ul>

      <!-- Authenticated User Menu -->
      <ul v-if="signedIn" class="flex flex-col gap-3">
        <!-- Role switching -->
        <li v-if="isSeller && showRoleSwitch">
          <UiButtonsTertiary @clicked="$router.push({name: 'username-selling-dashboard', params: {username}})" class="w-full text-left">Switch to Selling</UiButtonsTertiary>
        </li>

        <!-- Optional features -->
        <!-- Notifications -->
        <li>
          <UiButtonsTertiary class="flex gap-3 items-center justify-start w-full" :flexdisplay="true">
            <div class="relative">
              <UiIconsNotifications class="w-5 h-5" />
              <UiBadge value="1" size="small" v-if="hasNotifications" class="h-2 w-2 -top-0.5 -right-0.5 absolute scale-75"></UiBadge>
            </div>
            <span>Notifications</span>
          </UiButtonsTertiary>
        </li>

        <!-- Common dashboard items -->
        <li>
          <UiButtonsTertiary :to="dashboardRoute" class="w-full text-left">Dashboard</UiButtonsTertiary>
        </li>
        <li>
          <UiButtonsTertiary :to="{name: 'username-profile', params: {username}}" class="w-full text-left">Profile</UiButtonsTertiary>
        </li>
        <li>
          <UiButtonsTertiary :to="{name: 'username-settings', params: {username}}" class="w-full text-left">Settings</UiButtonsTertiary>
        </li>
        <li>
          <UiButtonsTertiary :to="{name: 'username-buying-dashboard', params: {username}}" class="w-full text-left">Orders</UiButtonsTertiary>
        </li>

        <!-- Logout button -->
        <li>
          <UiButtonsTertiary @clicked="handleLogout" class="w-full text-left">Log out</UiButtonsTertiary>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '~/stores/auth'
import { useAuthApi } from '~/composables/useAuthApi'
import { useAppToast } from '~/utils/toastify'

// Auth store
const authStore = useAuthStore()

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
    default: true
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