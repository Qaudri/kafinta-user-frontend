<template>
  <LayoutsDashboard mode="buyer">
    <div class="w-full">
      <!-- Error State -->
      <div v-if="error" class="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
        <p class="text-red-700">{{ error }}</p>
      </div>

      <!-- Empty Cart State -->
      <template v-if="cartStore.isEmpty && !isLoading">
        <div class="text-center py-16 flex flex-col items-center justify-center">
          <div class="rounded-full p-6 flex items-center justify-center mb-6 bg-accent-50 border border-accent-200 w-24 h-24">
            <UiIconsCart class="w-12 h-12 text-accent-400" />
          </div>
          <UiTypographyH3 class="text-secondary mb-3">Your cart is empty</UiTypographyH3>
          <UiTypographyP class="text-accent-500 mb-6 max-w-md">
            Start shopping to add items to your cart
          </UiTypographyP>
          <UiButton variant="primary" :to="{ path: '/marketplace' }">
            Continue Shopping
          </UiButton>
        </div>
      </template>

      <!-- Loading State -->
      <template v-else-if="isLoading">
        <div class="grid gap-6">
          <UiSkeleton height="120px" v-for="i in 3" :key="`skeleton-${i}`" class="rounded-lg" />
        </div>
      </template>

      <!-- Cart Items -->
      <template v-else>
        <div class="flex items-baseline justify-between gap-4 mb-6">
          <UiTypographyH2>My Cart</UiTypographyH2>
          <span class="text-sm text-accent-500 whitespace-nowrap">
            {{ cartStore.totalItems }} item{{ cartStore.totalItems === 1 ? '' : 's' }}
          </span>
        </div>
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Items List -->
          <div class="lg:col-span-2">
            <div class="border-y border-accent-200 divide-y divide-accent-100 pt-4">
              <CartItem
                v-for="item in cartStore.items"
                :key="item.id"
                :item="item"
                @update-quantity="handleUpdateQuantity"
                @remove="handleRemoveItem"
              />
            </div>
          </div>

          <!-- Cart Summary -->
          <div class="lg:col-span-1">
            <div class="sticky top-20 bg-accent-50 border border-accent-200 rounded-lg p-6">
              <UiTypographyH3 class="mb-4">Order Summary</UiTypographyH3>

              <div class="space-y-3 mb-6 pb-6 border-b border-accent-200">
                <div class="flex justify-between text-accent-600">
                  <span>Subtotal</span>
                  <span>₦{{ formatPrice(cartStore.subtotal) }}</span>
                </div>
                <div class="flex justify-between text-accent-600">
                  <span>Shipping</span>
                  <span>₦0.00</span>
                </div>
                <div class="flex justify-between text-accent-600">
                  <span>Tax</span>
                  <span>₦0.00</span>
                </div>
              </div>

              <div class="flex justify-between mb-6">
                <UiTypographyH3>Total</UiTypographyH3>
                <UiTypographyH3 class="text-primary">₦{{ formatPrice(cartStore.total) }}</UiTypographyH3>
              </div>

              <FormButton
                :loading="isCheckingOut"
                loading-text="Proceeding..."
                :disabled="cartStore.isEmpty"
                class="w-full justify-center mb-3"
                @click="handleCheckout"
              >
                Proceed to Checkout
              </FormButton>

              <UiButton
                variant="secondary"
                class="w-full"
                @click="handleContinueShopping"
              >
                Continue Shopping
              </UiButton>
            </div>
          </div>
        </div>
      </template>
    </div>
  </LayoutsDashboard>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'
import { useCartApi } from '~/composables/useCartApi'
import { useGuestCart } from '~/composables/useGuestCart'
import { useAppToast } from '~/utils/toastify'

definePageMeta({
  middleware: ['auth'],
  requiresAuth: true,
  requiresVerification: true
})

useHead({
  title: 'My Cart| Kafinta',
  meta: [
    { name: 'description', content: 'View and manage items in your shopping cart' }
  ]
})

const router = useRouter()
const authStore = useAuthStore()
const cartStore = useCartStore()
const guestCart = useGuestCart()
const toast = useAppToast()
const { fetchCart, removeFromCart, updateCartItem } = useCartApi()

const isLoading = ref<boolean>(true)
const isCheckingOut = ref<boolean>(false)
const error = ref<string | null>(null)

function formatPrice(price: number): string {
  // Handle invalid values
  const numPrice = Number(price) || 0
  return new Intl.NumberFormat('en-NG').format(numPrice)
}

async function handleUpdateQuantity(itemId: number, quantity: number): Promise<void> {
  if (quantity <= 0) {
    await handleRemoveItem(itemId)
  } else {
    await updateCartItem(itemId, quantity)
  }
}

async function handleRemoveItem(itemId: number): Promise<void> {
  await removeFromCart(itemId)
}

function handleContinueShopping() {
  router.push('/marketplace')
}

async function handleCheckout() {
  isCheckingOut.value = true
  await router.push({
    name: 'username-buying-checkout',
    params: { username: authStore.user?.username }
  })
  isCheckingOut.value = false
}

onMounted(async () => {
  try {
    isLoading.value = true
    error.value = null

    // Load guest cart from localStorage if available
    guestCart.loadCart()

    // If user is authenticated, fetch their cart from server
    if (authStore.isAuthenticated) {
      cartStore.setGuestMode(false)
      await fetchCart()
    } else {
      // User is not authenticated, use guest cart
      cartStore.setGuestMode(true)
      // Cast guest cart items to CartItem format
      cartStore.setItems(guestCart.items.value as any)
    }
  } catch (err) {
    console.error('Failed to load cart:', err)
    error.value = 'Failed to load cart. Please try again.'
  } finally {
    isLoading.value = false
  }
})
</script>