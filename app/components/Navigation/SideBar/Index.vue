<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '~/stores/auth'
import { useAuthApi } from '~/composables/useAuthApi'
import { useOnboarding } from '~/composables/useOnboarding'
import { useAppToast } from '~/utils/toastify'
import type { UiIconName } from '~/components/Ui/Icon.vue'

interface SidebarNavItem {
  text: string
  route: string
  to: { name: string; params: { username: string } }
  icon: UiIconName
  requiresSeller?: boolean
  showWhen?: () => boolean
}

const props = withDefaults(defineProps<{
  username?: string
  defaultMode?: 'seller' | 'buyer'
  mobileOpen?: boolean
}>(), {
  username: 'user',
  defaultMode: 'seller',
  mobileOpen: false
})

const emit = defineEmits<{
  (e: 'closeMobile'): void
}>()

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const onboarding = useOnboarding()
const toast = useAppToast()

const currentMode = ref<'seller' | 'buyer'>(props.defaultMode)
const isLoggingOut = ref(false)

const effectiveUsername = computed(() => authStore.user?.username || props.username || 'user')
const isSeller = computed(() => authStore.isSeller)
const onboardingActive = computed(() => onboarding.isOnboardingActive.value)

const sellerNavigationItems = computed<SidebarNavItem[]>(() => [
  {
    text: 'Onboarding',
    route: 'onboarding',
    to: { name: 'username-selling-onboarding', params: { username: effectiveUsername.value } },
    icon: 'profile',
    requiresSeller: false,
    showWhen: () => !authStore.isSeller || onboarding.isOnboardingActive.value
  },
  {
    text: 'Dashboard',
    route: 'selling-dashboard',
    to: { name: 'username-selling-dashboard', params: { username: effectiveUsername.value } },
    icon: 'dashboard',
    requiresSeller: true
  },
  {
    text: 'Products',
    route: 'selling-products',
    to: { name: 'username-selling-products', params: { username: effectiveUsername.value } },
    icon: 'package',
    requiresSeller: true
  },
  {
    text: 'Inventory',
    route: 'selling-inventory',
    to: { name: 'username-selling-inventory', params: { username: effectiveUsername.value } },
    icon: 'layers',
    requiresSeller: true
  },
  {
    text: 'Orders',
    route: 'selling-orders',
    to: { name: 'username-selling-orders', params: { username: effectiveUsername.value } },
    icon: 'orders',
    requiresSeller: true
  },
  {
    text: 'Earnings',
    route: 'selling-earnings',
    to: { name: 'username-selling-earnings', params: { username: effectiveUsername.value } },
    icon: 'wallet',
    requiresSeller: true
  }
])

const buyerNavigationItems = computed<SidebarNavItem[]>(() => [
  {
    text: 'Dashboard',
    route: 'buying-dashboard',
    to: { name: 'username-buying-dashboard', params: { username: effectiveUsername.value } },
    icon: 'dashboard'
  },
  {
    text: 'Cart',
    route: 'buying-cart',
    to: { name: 'username-buying-cart', params: { username: effectiveUsername.value } },
    icon: 'cart'
  },
  {
    text: 'Orders',
    route: 'buying-orders',
    to: { name: 'username-buying-orders', params: { username: effectiveUsername.value } },
    icon: 'orders'
  }
])

const visibleNavItems = computed(() => {
  const items = currentMode.value === 'seller'
    ? sellerNavigationItems.value
    : buyerNavigationItems.value

  return items.filter(item => (item.showWhen ? item.showWhen() : true))
})

function isRouteActive(routeSegment: string): boolean {
  const name = typeof route.name === 'string' ? route.name : ''
  return name.includes(routeSegment)
}

function updateCurrentMode() {
  const name = typeof route.name === 'string' ? route.name : ''
  if (name.includes('selling')) {
    currentMode.value = 'seller'
  } else if (name.includes('buying')) {
    currentMode.value = 'buyer'
  }
}

function checkOnboardingRedirect() {
  const name = typeof route.name === 'string' ? route.name : ''
  if (
    !authStore.isSeller &&
    name.includes('selling') &&
    !name.includes('onboarding')
  ) {
    router.push({
      name: 'username-selling-onboarding',
      params: { username: effectiveUsername.value }
    })
  }
}

function closeMobile() {
  emit('closeMobile')
}

function switchToBuying() {
  closeMobile()
  router.push({
    name: 'username-buying-dashboard',
    params: { username: effectiveUsername.value }
  })
}

function switchToSelling() {
  closeMobile()
  router.push({
    name: 'username-selling-dashboard',
    params: { username: effectiveUsername.value }
  })
}

function becomeASeller() {
  closeMobile()
  router.push({
    name: 'username-selling-onboarding',
    params: { username: effectiveUsername.value }
  })
}

async function logout() {
  if (isLoggingOut.value) return
  isLoggingOut.value = true

  try {
    const authApi = useAuthApi()
    const result = await authApi.logout()

    if (result.status === 'success') {
      toast.success(result.message || 'Successfully logged out')
    } else {
      toast.error(result.message || 'Logout failed')
    }

    closeMobile()
    router.push('/auth/login')
  } catch (error) {
    console.error('Logout error:', error)
    toast.error('An unexpected error occurred during logout')
    closeMobile()
    router.push('/auth/login')
  } finally {
    isLoggingOut.value = false
  }
}

watch(
  () => route.path,
  () => {
    updateCurrentMode()
    checkOnboardingRedirect()
    closeMobile()
  }
)

onMounted(() => {
  updateCurrentMode()
  checkOnboardingRedirect()
})
</script>

<template>
  <div>
    <!-- Mobile Backdrop -->
    <div
      v-if="mobileOpen"
      @click="closeMobile"
      class="fixed inset-0 z-110 bg-secondary/60 backdrop-blur-sm transition-opacity duration-fast lg:hidden"
      aria-hidden="true"
    />

    <!-- Sidebar Rail / Mobile Drawer -->
    <aside
      :class="mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'"
      class="fixed inset-y-0 left-0 z-120 flex w-72 flex-col border-r border-ui-border bg-surface text-content transition-transform duration-ui lg:w-64"
      aria-label="Dashboard navigation"
    >
      <!-- Top Brand Bar -->
      <div class="flex h-16 shrink-0 items-center justify-between border-b border-ui-border px-5">
        <NuxtLink
          :to="currentMode === 'seller'
            ? { name: 'username-selling-dashboard', params: { username: effectiveUsername } }
            : { name: 'username-buying-dashboard', params: { username: effectiveUsername } }"
          class="flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-ui"
          @click="closeMobile"
        >
          <NavigationLogo class="w-28" />
        </NuxtLink>

        <button
          type="button"
          @click="closeMobile"
          class="inline-flex h-9 w-9 items-center justify-center rounded-ui text-content-muted hover:bg-surface-muted hover:text-content focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand lg:hidden"
          aria-label="Close navigation menu"
        >
          <UiIcon name="close" size="sm" />
        </button>
      </div>

      <!-- Primary Navigation Links -->
      <div class="flex-1 overflow-y-auto px-3 py-4">
        <p class="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-content-muted">
          {{ currentMode === 'seller' ? 'Seller Workspace' : 'Buyer Account' }}
        </p>

        <nav class="space-y-1">
          <NavigationSideBarMenu
            v-for="item in visibleNavItems"
            :key="item.text"
            :menu-text="item.text"
            :icon="item.icon"
            :to="item.to"
            :is-active="isRouteActive(item.route)"
            :is-seller="item.requiresSeller ? isSeller : true"
            :disabled="onboardingActive && item.text !== 'Onboarding'"
            @click="closeMobile"
          />
        </nav>

        <div class="mt-6 border-t border-ui-border pt-4">
          <p class="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-content-muted">
            Quick Links
          </p>
          <nav class="space-y-1">
            <NavigationSideBarMenu
              menu-text="Marketplace"
              icon="store"
              to="/marketplace"
              :is-active="false"
              @click="closeMobile"
            />
            <NavigationSideBarMenu
              menu-text="Profile"
              icon="profile"
              :to="{ name: 'username-profile', params: { username: effectiveUsername } }"
              :is-active="isRouteActive('username-profile')"
              @click="closeMobile"
            />
            <NavigationSideBarMenu
              menu-text="Settings"
              icon="settings"
              :to="{ name: 'username-settings', params: { username: effectiveUsername } }"
              :is-active="isRouteActive('username-settings')"
              @click="closeMobile"
            />
          </nav>
        </div>
      </div>

      <!-- Bottom Mode Switcher & User Card -->
      <div class="shrink-0 border-t border-ui-border bg-surface-subtle p-3 space-y-3">
        <!-- Mode Switch Action -->
        <UiButton
          v-if="currentMode === 'seller'"
          variant="secondary"
          size="sm"
          class="w-full"
          @click="switchToBuying"
        >
          Switch to Buying
        </UiButton>
        <UiButton
          v-else-if="isSeller"
          variant="secondary"
          size="sm"
          class="w-full"
          @click="switchToSelling"
        >
          Switch to Selling
        </UiButton>
        <UiButton
          v-else
          variant="primary"
          size="sm"
          class="w-full"
          @click="becomeASeller"
        >
          Become a Seller
        </UiButton>

        <!-- User Identity & Logout -->
        <div class="flex items-center justify-between gap-2 rounded-ui border border-ui-border bg-surface p-2.5">
          <NuxtLink
            :to="{ name: 'username-profile', params: { username: effectiveUsername } }"
            class="flex min-w-0 items-center gap-2.5 rounded-ui focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            @click="closeMobile"
          >
            <UserProfilePicture :username="effectiveUsername" :large_dimensions="false" />
            <div class="min-w-0">
              <p class="truncate text-sm font-medium text-content">{{ effectiveUsername }}</p>
              <p class="text-xs text-content-muted capitalize">{{ currentMode }}</p>
            </div>
          </NuxtLink>

          <button
            type="button"
            :disabled="isLoggingOut"
            @click="logout"
            class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-ui text-content-muted transition-colors duration-fast hover:bg-status-danger/10 hover:text-status-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-status-danger disabled:opacity-50"
            aria-label="Log out"
            title="Log out"
          >
            <UiIcon :name="isLoggingOut ? 'loader' : 'logout'" size="sm" :class="{ 'animate-spin': isLoggingOut }" />
          </button>
        </div>
      </div>
    </aside>
  </div>
</template>
