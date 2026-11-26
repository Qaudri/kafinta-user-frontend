<template>
  <AuthFrame :card="false">
    <UiResponse
      :status="authStatus"
      :title="responseTitle"
      :description="responseDescription"
      :action-label="responseActionLabel"
      @action="handleResponseAction"
    />
  </AuthFrame>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

definePageMeta({
  middleware: ['auth'],
  guestOnly: true
})

const route = useRoute()
const router = useRouter()

const authStatus = ref<'loading' | 'success' | 'error'>('loading')
const errorMessage = ref('')
const providerName = ref('')
const isNewUser = ref(false)
let redirectTimer: ReturnType<typeof setTimeout> | undefined

onBeforeUnmount(() => {
  if (redirectTimer) clearTimeout(redirectTimer)
})

const responseTitle = computed(() => {
  if (authStatus.value === 'loading') return 'Completing sign in'
  if (authStatus.value === 'success') return 'Authentication successful'
  return 'Authentication failed'
})

const responseDescription = computed(() => {
  if (authStatus.value === 'loading') {
    return `Please wait while we complete your ${providerName.value || 'provider'} sign in.`
  }
  if (authStatus.value === 'success') {
    return isNewUser.value ? 'Welcome! Your account has been created.' : 'Welcome back!'
  }
  return errorMessage.value
})

const responseActionLabel = computed(() => {
  if (authStatus.value === 'error') return 'Back to sign in'
  return undefined
})

onMounted(async () => {
  await processOAuthCallback()
})

const processOAuthCallback = async () => {
  try {
    // Extract provider from URL path or query
    const provider = typeof route.query.provider === 'string'
      ? route.query.provider
      : extractProviderFromPath()

    if (!provider) {
      throw new Error('OAuth provider not specified')
    }

    providerName.value = provider.charAt(0).toUpperCase() + provider.slice(1)

    // Check for OAuth error in query params
    if (route.query.error) {
      throw new Error(route.query.error_description as string || 'OAuth authentication was cancelled or failed')
    }

    // The OAuth callback should have been handled by the backend
    // and the user should be authenticated via cookies
    // Let's verify the authentication status
    const authApi = useAuthApi()
    const profileResponse = await authApi.fetchProfile()

    if (profileResponse.status === 'success' && profileResponse.data?.user) {
      // Authentication successful
      authStatus.value = 'success'

      // Check if this is a new user (you might need to add this to the backend response)
      isNewUser.value = route.query.is_new_user === 'true'

      // Transfer guest cart items to authenticated user's cart
      const { useGuestCart } = await import('~/composables/useGuestCart');
      const { useCartApi } = await import('~/composables/useCartApi');
      const guestCart = useGuestCart();
      const cartApi = useCartApi();

      guestCart.loadCart();
      if (guestCart.items.value.length > 0) {
        try {
          await cartApi.transferGuestCart(guestCart.items.value);
          guestCart.clearCart();
        } catch (error) {
          console.error('Failed to transfer guest cart:', error);
          // Don't block OAuth callback if cart transfer fails
        }
      }

      // Redirect to dashboard after a short delay
      redirectTimer = setTimeout(() => {
        authApi.navigateToDashboard()
      }, 2000)

    } else {
      throw new Error('Authentication verification failed')
    }

  } catch (error) {
    console.error('OAuth callback error:', error)
    authStatus.value = 'error'
    errorMessage.value = error instanceof Error ? error.message : 'An unexpected error occurred'
  }
}

const extractProviderFromPath = (): string => {
  // Extract provider from URL path like /auth/oauth/callback?provider=google
  // or from referrer if available
  const path = route.path
  const segments = path.split('/')

  // Look for provider in various places
  if (typeof route.query.provider === 'string') {
    return route.query.provider
  }

  // Check if provider is in the path
  const providerIndex = segments.indexOf('callback') - 1
  if (providerIndex >= 0 && segments[providerIndex] && segments[providerIndex] !== 'oauth') {
    return segments[providerIndex]
  }

  return ''
}

function handleResponseAction() {
  if (authStatus.value === 'error') {
    router.push('/auth/login')
  }
}
</script>
