<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '~/stores/auth'

const props = withDefaults(defineProps<{
  mode?: 'seller' | 'buyer'
  pageTitle?: string
}>(), {
  mode: 'buyer',
  pageTitle: ''
})

const route = useRoute()
const authStore = useAuthStore()
const mobileSidebarOpen = ref(false)

const username = computed(() => authStore.user?.username || 'user')

// Determine the actual mode based on route and user role.
// Ensures onboarding pages show the buyer navbar even though they are under /selling/.
const actualMode = computed<'seller' | 'buyer'>(() => {
  if (route.name && typeof route.name === 'string' && route.name.includes('selling') && !authStore.isSeller) {
    return 'buyer'
  }
  return props.mode
})
</script>

<template>
  <div class="min-h-screen w-full bg-surface text-content">
    <!-- Seller Mode: Persistent Sidebar + Top Utility Bar -->
    <template v-if="actualMode === 'seller'">
      <NavigationSideBar
        :username="username"
        default-mode="seller"
        :mobile-open="mobileSidebarOpen"
        @close-mobile="mobileSidebarOpen = false"
      />

      <header class="sticky top-0 z-40 h-16 border-b border-ui-border bg-surface/95 backdrop-blur lg:pl-64">
        <div class="mx-auto flex h-full max-w-page items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div class="flex items-center gap-3">
            <button
              type="button"
              @click="mobileSidebarOpen = true"
              class="inline-flex h-10 w-10 items-center justify-center rounded-ui border border-ui-border bg-surface text-content hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand lg:hidden"
              aria-label="Open navigation menu"
            >
              <UiIcon name="menu" size="sm" />
            </button>
            <span v-if="pageTitle" class="text-base font-semibold text-content truncate">
              {{ pageTitle }}
            </span>
            <span v-else class="text-sm font-medium text-content-muted hidden sm:inline">
              Seller Workspace
            </span>
          </div>

          <div class="flex items-center gap-2">
            <button
              type="button"
              class="relative inline-flex h-10 w-10 items-center justify-center rounded-ui text-content-muted hover:bg-surface-muted hover:text-content focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              aria-label="Notifications"
            >
              <UiIcon name="bell" size="sm" />
            </button>

            <UiThemeToggle />

            <NuxtLink
              :to="{ name: 'username-profile', params: { username } }"
              class="ml-1 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              aria-label="Profile"
            >
              <UserProfilePicture :username="username" :large_dimensions="false" />
            </NuxtLink>
          </div>
        </div>
      </header>

      <main class="min-h-[calc(100vh-4rem)] lg:pl-64">
        <div class="mx-auto max-w-page px-4 py-6 sm:px-6 lg:px-8">
          <slot />
        </div>
      </main>
    </template>

    <!-- Buyer Mode: Marketplace Navbar -->
    <template v-else>
      <NavigationNavBar :showMarketplaceLink="false" />

      <main class="mx-auto min-h-screen w-full max-w-page px-4 pb-10 pt-20 sm:px-6 md:pt-24 lg:px-8">
        <slot />
      </main>
    </template>
  </div>
</template>
