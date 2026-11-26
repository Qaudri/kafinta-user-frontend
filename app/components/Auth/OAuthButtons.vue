<template>
  <div class="oauth-buttons">
    <!-- Divider -->
    <div class="flex items-center my-4">
      <div class="flex-1 border-t border-ui-border"></div>
      <span class="px-4 text-sm text-content-muted">{{ dividerText }}</span>
      <div class="flex-1 border-t border-ui-border"></div>
    </div>

    <!-- OAuth Provider Buttons - Row Layout -->
    <div class="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
      <UiButton
        v-for="provider in Object.keys(oauthProviders)" :key="provider"
        variant="outline"
        size="sm"
        type="button"
        @click="handleOAuthLogin(provider)"
        :disabled="isLoading"
        :loading="isLoading && activeProvider === provider"
        loading-text="Connecting..."
        class="min-h-11 w-full px-2"
      >
        <!-- Provider Icon -->
        <img
          :src="getProviderIcon(provider)"
          :alt="`${oauthProviders[provider as keyof typeof oauthProviders].name} logo`"
          :class="[getProviderIconClass(provider), provider === 'apple' ? 'dark:invert' : '']"
          :style="getProviderIconStyle(provider)"
        />

        <!-- Provider Name -->
        <span class="text-content">
          {{ oauthProviders[provider as keyof typeof oauthProviders].name }}
        </span>
      </UiButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface Props {
  dividerText?: string
}

withDefaults(defineProps<Props>(), {
  dividerText: 'Or continue with'
})

const {
  isLoading,
  oauthProviders,
  loginWithProvider
} = useOAuth()

const activeProvider = ref<string | null>(null)

// Get the SVG icon path for each provider
const getProviderIcon = (provider: string) => {
  const iconMap: Record<string, string> = {
    google: '/images/logos/google.svg',
    facebook: '/images/logos/facebook_f.svg',
    apple: '/images/logos/apple.svg'
  }
  return iconMap[provider] || ''
}

// Get CSS classes for each provider icon (for proper sizing)
const getProviderIconClass = (provider: string) => {
  const classMap: Record<string, string> = {
    google: 'w-5 h-5',
    facebook: 'w-5 h-5',
    apple: 'w-4 h-5' // Apple logo is taller, so reduce width to maintain aspect ratio
  }
  return classMap[provider] || 'w-5 h-5'
}

// Get styling for each provider icon (for coloring SVGs)
const getProviderIconStyle = (provider: string) => {
  const styleMap: Record<string, Record<string, string>> = {
    facebook: {
      filter: 'brightness(0) saturate(100%) invert(27%) sepia(96%) saturate(1652%) hue-rotate(213deg) brightness(97%) contrast(97%)'
    },
    google: {
      // Google SVG should already have the gradient, no filter needed
    }
  }
  return styleMap[provider] || {}
}

// Handle OAuth login - errors will be shown when user clicks
const handleOAuthLogin = async (provider: string) => {
  activeProvider.value = provider
  try {
    await loginWithProvider(provider)
  } finally {
    activeProvider.value = null
  }
}
</script>
