<template>
  <LayoutsDashboard mode="buyer">
    <div class="w-full">
      <div class="mb-8">
        <NuxtLink :to="{ name: 'username-buying-cart', params: { username: username } }" class="text-sm text-primary hover:underline">Back to cart</NuxtLink>
        <UiTypographyH2 class="mt-3">Checkout</UiTypographyH2>
        <UiTypographyP class="mt-2 text-accent-600">Enter your delivery details. Your final total is calculated by the server before payment.</UiTypographyP>
      </div>

      <div v-if="error" class="mb-6 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">{{ error }}</div>

      <div class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <form class="border-y border-accent-200 py-6" @submit.prevent="submitCheckout">
          <div class="grid gap-5 sm:grid-cols-2">
            <FormInput v-model:inputValue="form.shipping_name" label="Full name" :error="errors.shipping_name" autocomplete="name" />
            <FormInput v-model:inputValue="form.shipping_phone" label="Phone number" :error="errors.shipping_phone" autocomplete="tel" />
            <FormInput v-model:inputValue="form.shipping_address" label="Street address" :error="errors.shipping_address" class="sm:col-span-2" autocomplete="street-address" />
            <FormInput v-model:inputValue="form.shipping_city" label="City" :error="errors.shipping_city" autocomplete="address-level2" />
            <FormInput v-model:inputValue="form.shipping_state" label="State" :error="errors.shipping_state" autocomplete="address-level1" />
            <FormInput v-model:inputValue="form.shipping_postal_code" label="Postal code" :error="errors.shipping_postal_code" autocomplete="postal-code" />
            <FormInput v-model:inputValue="form.shipping_country" label="Country" :error="errors.shipping_country" autocomplete="country-name" />
            <FormTextarea v-model:inputValue="form.notes" label="Delivery notes (optional)" class="sm:col-span-2" :rows="3" />
          </div>

          <FormButton
            :loading="isSubmitting"
            loading-text="Processing..."
            :disabled="cartStore.isEmpty || isCalculating || !checkoutSummary"
            class="mt-8"
          >
            Continue to payment
          </FormButton>
        </form>

        <aside class="h-fit border border-accent-200 bg-accent-50 p-5">
          <UiTypographyH3 class="mb-5">Order summary</UiTypographyH3>
          <div class="space-y-3 border-b border-accent-200 pb-5 text-sm">
            <div v-for="item in cartStore.items" :key="item.id" class="flex justify-between gap-4">
              <span class="min-w-0 text-accent-600">{{ item.product.name }} × {{ item.quantity }}</span>
            </div>
          </div>
          <div v-if="isCalculating" class="py-5 text-sm text-accent-600" role="status">
            Calculating your total…
          </div>
          <div v-else-if="!checkoutSummary" class="space-y-3 py-5">
            <p class="text-sm text-red-700" role="alert">
              {{ calculationError || 'Checkout totals are unavailable.' }}
            </p>
            <UiButton type="button" variant="outline" @click="refreshCheckoutTotals">
              Retry calculation
            </UiButton>
          </div>
          <div v-else class="space-y-3 pt-5 text-sm">
            <div class="flex justify-between">
              <span class="text-accent-600">Subtotal</span>
              <span>₦{{ formatPrice(checkoutSummary.subtotal) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-accent-600">Shipping</span>
              <span>₦{{ formatPrice(checkoutSummary.shipping) }}</span>
            </div>
            <div class="flex justify-between border-b border-accent-200 pb-3">
              <span class="text-accent-600">Tax</span>
              <span>₦{{ formatPrice(checkoutSummary.tax) }}</span>
            </div>
            <div class="flex justify-between font-semibold">
              <span>Total</span>
              <span class="text-primary">₦{{ formatPrice(checkoutSummary.total) }}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </LayoutsDashboard>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'
import { useCartApi } from '~/composables/useCartApi'
import { useOrdersApi, type ShippingAddress } from '~/composables/useOrdersApi'
import type { CheckoutSummary } from '~/utils/checkout'

definePageMeta({
  middleware: ['auth'],
  requiresAuth: true,
  requiresVerification: true
})

const router = useRouter()
const authStore = useAuthStore()
const cartStore = useCartStore()
const { fetchCart } = useCartApi()
const { calculateCheckout, placeOrder } = useOrdersApi()
const username = authStore.user?.username || 'user'
const isSubmitting = ref(false)
const isCalculating = ref(false)
const error = ref('')
const calculationError = ref('')
const checkoutSummary = ref<CheckoutSummary | null>(null)
const errors = reactive<Record<string, string>>({})
const form = reactive<ShippingAddress>({
  shipping_name: authStore.user?.name || '',
  shipping_address: '',
  shipping_city: '',
  shipping_state: '',
  shipping_postal_code: '',
  shipping_country: 'Nigeria',
  shipping_phone: '',
  notes: ''
})

function formatPrice(price: number | string) {
  return new Intl.NumberFormat('en-NG').format(Number(price) || 0)
}

function validateForm() {
  Object.keys(errors).forEach(key => delete errors[key])
  for (const field of ['shipping_name', 'shipping_address', 'shipping_city', 'shipping_state', 'shipping_postal_code', 'shipping_country', 'shipping_phone']) {
    if (!form[field as keyof ShippingAddress]) errors[field] = 'This field is required.'
  }
  return Object.keys(errors).length === 0
}

async function refreshCheckoutTotals() {
  if (cartStore.isEmpty || isCalculating.value) return false

  isCalculating.value = true
  calculationError.value = ''
  checkoutSummary.value = null

  try {
    checkoutSummary.value = await calculateCheckout(form)
    return true
  } catch (err: any) {
    calculationError.value = err?.data?.message || err?.message || 'Unable to calculate checkout totals.'
    return false
  } finally {
    isCalculating.value = false
  }
}

async function submitCheckout() {
  if (!validateForm() || isSubmitting.value) return
  error.value = ''

  if (!await refreshCheckoutTotals()) {
    error.value = calculationError.value
    return
  }

  isSubmitting.value = true
  try {
    const response = await placeOrder(form)
    const data = response?.data?.data || response?.data
    const authorizationUrl = data?.payment?.authorization_url
    const reference = data?.payment?.reference
    const orderNumber = data?.order_number || data?.id || data?.order_id
    if (!authorizationUrl || !reference || !orderNumber) throw new Error('The payment session response is incomplete.')

    await router.push({
      name: 'username-buying-payment',
      params: { username },
      query: { reference, order: orderNumber }
    })
    if (import.meta.client) window.location.assign(authorizationUrl)
  } catch (err: any) {
    error.value = err?.data?.message || err?.message || 'Unable to start checkout. Please try again.'
  } finally {
    isSubmitting.value = false
  }
}

onMounted(async () => {
  try {
    if (!cartStore.hasLoaded) await fetchCart()
    if (cartStore.isEmpty) {
      await router.push({ name: 'username-buying-cart', params: { username } })
      return
    }
    await refreshCheckoutTotals()
  } catch (err: any) {
    calculationError.value = err?.data?.message || err?.message || 'Unable to load checkout totals.'
  }
})
</script>
