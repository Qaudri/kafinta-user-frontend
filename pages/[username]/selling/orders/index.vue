<template>
  <LayoutsDashboard mode="seller" page_title="Orders Overview">
    <div class="flex divide-x border w-full border-accent-200 rounded-md mb-5 overflow-x-auto">
      <button v-for="(filter, index) in filters" :key="filter" @click="activeFilter = filter" :class="[activeFilter === filter ? 'bg-secondary text-white' : 'bg-accent-200 text-secondary', index === 0 ? 'rounded-l-md' : '', index === filters.length - 1 ? 'rounded-r-md' : '']" class="whitespace-nowrap px-5 py-3">{{ filter }}</button>
    </div>

    <div v-if="error" class="mb-5 border border-red-200 bg-red-50 p-4 text-red-700">{{ error }}</div>
    <ul v-if="filteredOrders.length" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 w-full">
      <li class="rounded-2xl border border-accent-200 block" v-for="order in filteredOrders" :key="order.id">
        <ProductsImage class="rounded-t-2xl" />
        <div class="p-5 flex flex-col gap-5">
          <ProductsName>Order #{{ order.order_number || order.id }}</ProductsName>
          <ul class="grid grid-cols-2 gap-5">
            <li>
              <UiTypographyH3>{{ order.items?.length || 0 }}</UiTypographyH3>
              <UiTypographyP>Quantity</UiTypographyP>
            </li>
            <li>
              <UiTypographyH3>₦{{ formatPrice(order.total) }}</UiTypographyH3>
              <UiTypographyP>Price</UiTypographyP>
            </li>
            <li>
              <UiTypographyH3>{{ formatDate(order.created_at) }}</UiTypographyH3>
              <UiTypographyP>Date</UiTypographyP>
            </li>
            <li>
              <select v-model="order.status" class="w-full border border-accent-200 rounded px-2 py-1 text-sm" @change="updateStatus(order)">
                <option v-for="statusOption in statusOptions" :key="statusOption" :value="statusOption">{{ statusOption }}</option>
              </select>
              <UiTypographyP>Status</UiTypographyP>
            </li>
          </ul>
        </div>
      </li>
    </ul>
    <div v-else class="py-12 text-center text-accent-600">{{ isLoading ? 'Loading orders...' : 'No orders in this status.' }}</div>
  </LayoutsDashboard>
</template>
<script setup lang="ts">
definePageMeta({
  middleware: ['auth'],
  requiresAuth: true,
  requiresVerification: true,
  requiresSeller: true
});

useHead({
  title: 'Manage Orders | Kafinta',
  meta: [
    { name: 'description', content: 'Manage your customer orders on Kafinta' }
  ]
});

import { ref, computed, onMounted } from 'vue';
import { useOrdersApi, type Order } from '~/composables/useOrdersApi';

const { getSellerOrders, updateSellerOrderStatus } = useOrdersApi();
const filters = ['pending', 'processing', 'shipped', 'delivered', 'completed', 'cancelled'];
const statusOptions = ['pending', 'processing', 'shipped', 'delivered', 'completed', 'cancelled'];
const activeFilter = ref('pending');
const orders = ref<Order[]>([]);
const isLoading = ref(true);
const error = ref('');
const filteredOrders = computed(() => orders.value.filter(order => order.status === activeFilter.value));

function formatPrice(price: number | string | undefined) {
  return new Intl.NumberFormat('en-NG').format(Number(price) || 0);
}

function formatDate(date: string | undefined) {
  return date ? new Date(date).toLocaleDateString() : 'Date unavailable';
}

async function updateStatus(order: Order) {
  try {
    await updateSellerOrderStatus(order.id, order.status);
  } catch (err: any) {
    error.value = err?.data?.message || err?.message || 'Unable to update order status.';
  }
}

onMounted(async () => {
  try {
    orders.value = await getSellerOrders();
  } catch (err: any) {
    error.value = err?.data?.message || err?.message || 'Unable to load orders.';
  } finally {
    isLoading.value = false;
  }
});
</script>
<style>
th, td {
  padding: 1rem;
}
</style>