<template>
  <LayoutsDashboard mode="buyer">
    <div class="mb-8">
      <NuxtLink :to="{ name: 'username-buying-orders', params: { username } }" class="text-sm text-primary hover:underline">Back to orders</NuxtLink>
      <div class="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <UiTypographyH2>Order #{{ order?.order_number || order?.id || route.params.id }}</UiTypographyH2>
        <span v-if="order" :class="statusClass(order.status)" class="w-fit rounded-full px-3 py-1 text-sm font-medium">{{ order.status }}</span>
      </div>
    </div>

    <div v-if="error" class="border border-red-200 bg-red-50 p-4 text-red-700">{{ error }}</div>
    <div v-else-if="isLoading" class="text-accent-600">Loading order...</div>
    <div v-else-if="order" class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div class="border-y border-accent-200 divide-y divide-accent-100">
        <div v-for="item in order.items || []" :key="item.id" class="flex gap-4 py-5">
          <div class="min-w-0 flex-1">
            <p class="font-medium text-secondary">{{ item.product?.name || item.name || 'Product' }}</p>
            <p class="mt-1 text-sm text-accent-600">Quantity: {{ item.quantity }}</p>
          </div>
          <span class="whitespace-nowrap text-secondary">₦{{ formatPrice(item.total || item.subtotal || item.price * item.quantity) }}</span>
        </div>
      </div>

      <aside class="h-fit border border-accent-200 bg-accent-50 p-5">
        <UiTypographyH3 class="mb-5">Order summary</UiTypographyH3>
        <div class="space-y-3 text-sm">
          <div class="flex justify-between"><span class="text-accent-600">Subtotal</span><span>₦{{ formatPrice(order.subtotal) }}</span></div>
          <div class="flex justify-between"><span class="text-accent-600">Payment</span><span>{{ order.is_paid || order.paid_at ? 'Paid' : 'Pending' }}</span></div>
          <div class="flex justify-between border-t border-accent-200 pt-3 font-semibold"><span>Total</span><span class="text-primary">₦{{ formatPrice(order.total) }}</span></div>
        </div>
        <button v-if="order.status === 'pending' && !order.is_paid" type="button" class="mt-6 w-full rounded-md border border-red-200 px-4 py-2 text-red-600 hover:bg-red-50" @click="cancel">Cancel order</button>
      </aside>
    </div>
  </LayoutsDashboard>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useOrdersApi, type Order } from '~/composables/useOrdersApi'

const route = useRoute()
const router = useRouter()
const { getOrder, cancelOrder } = useOrdersApi()
const username = String(route.params.username)
const order = ref<Order | null>(null)
const isLoading = ref(true)
const error = ref('')

function formatPrice(price: number | string) {
  return new Intl.NumberFormat('en-NG').format(Number(price) || 0)
}

function statusClass(status: string) {
  return status === 'cancelled' ? 'bg-red-100 text-red-700' : status === 'delivered' || status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-accent-100 text-secondary'
}

async function cancel() {
  const orderNumber = String(order.value?.order_number || order.value?.id || '')
  if (!orderNumber || !window.confirm('Cancel this order?')) return
  await cancelOrder(orderNumber)
  order.value = await getOrder(orderNumber)
}

onMounted(async () => {
  try {
    order.value = await getOrder(String(route.params.id))
  } catch (err: any) {
    error.value = err?.data?.message || err?.message || 'Unable to load this order.'
  } finally {
    isLoading.value = false
  }
})
</script>
