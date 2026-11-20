<template>
  <LayoutsDashboard mode="buyer">
    <div class="mx-auto max-w-xl border-y border-accent-200 py-12 text-center">
      <UiIconsLoading v-if="status === 'checking'" class="mx-auto mb-5 h-12 w-12 text-primary" />
      <UiIconsSuccess v-else-if="status === 'success'" class="mx-auto mb-5 h-16 w-16 text-green-600" />
      <UiIconsError v-else class="mx-auto mb-5 h-16 w-16 text-red-600" />

      <UiTypographyH2>{{ title }}</UiTypographyH2>
      <UiTypographyP class="mt-3 text-accent-600">{{ message }}</UiTypographyP>

      <div class="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <NuxtLink v-if="status === 'success'" :to="{ name: 'username-buying-orders', params: { username } }" class="rounded-md bg-secondary px-5 py-2 text-white hover:bg-primary">View orders</NuxtLink>
        <button v-if="status === 'error' && reference" type="button" class="rounded-md bg-secondary px-5 py-2 text-white hover:bg-primary" @click="checkPayment">Check again</button>
        <NuxtLink :to="{ name: 'username-buying-dashboard', params: { username } }" class="rounded-md border border-accent-200 px-5 py-2 text-secondary hover:border-primary hover:text-primary">Dashboard</NuxtLink>
      </div>
    </div>
  </LayoutsDashboard>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useCartStore } from '~/stores/cart'
import { useOrdersApi } from '~/composables/useOrdersApi'

const route = useRoute()
const cartStore = useCartStore()
const { verifyPayment, getOrder } = useOrdersApi()
const username = String(route.params.username)
const reference = String(route.query.reference || '')
const orderId = String(route.query.order || '')
const status = ref<'checking' | 'success' | 'error'>('checking')
const message = ref('We are confirming your payment with the payment provider.')

const title = computed(() => status.value === 'checking' ? 'Verifying payment' : status.value === 'success' ? 'Payment confirmed' : 'Payment needs attention')

async function checkPayment() {
  if (!reference && !orderId) {
    status.value = 'error'
    message.value = 'No payment reference was provided. Please check your orders or contact support.'
    return
  }
  status.value = 'checking'
  try {
    const result = reference ? await verifyPayment(reference) : await getOrder(orderId)
    const paymentStatus = result?.payment?.status || result?.status
    const paid = result?.is_paid === true || !!result?.paid_at || paymentStatus === 'success' || paymentStatus === 'paid'
    if (paid) {
      cartStore.clearCart()
      status.value = 'success'
      message.value = 'Your order has been paid successfully.'
    } else {
      status.value = 'error'
      message.value = 'The payment is not confirmed yet. If you just paid, wait a moment and check again.'
    }
  } catch (err: any) {
    status.value = 'error'
    message.value = err?.data?.message || err?.message || 'We could not verify the payment yet.'
  }
}

onMounted(checkPayment)
</script>
