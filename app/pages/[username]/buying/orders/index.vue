
<template>
  <LayoutsDashboard mode="buyer">
    <div class="flex divide-x border w-full border-accent-200 rounded-md mb-5 overflow-x-auto">
      <button
        v-for="(status, index) in orderStatuses"
        :key="status.id"
        @click="activeStatus = status.id"
        :class="[
          'px-5 py-3 flex-1 text-sm md:text-base transition-colors duration-300',
          activeStatus === status.id ? 'bg-secondary text-white' : 'bg-accent-200 text-secondary',
          index === 0 ? 'rounded-l-md' : '',
          index === orderStatuses.length - 1 ? 'rounded-r-md' : ''
        ]"
      >
        {{ status.label }}
      </button>
    </div>

    <div v-if="loadError" class="mb-5 border border-red-200 bg-red-50 p-4 text-red-700">{{ loadError }}</div>

    <!-- Orders List -->
    <ul v-if="filteredOrders.length > 0" class="space-y-4">
      <li v-for="order in filteredOrders" :key="order.id" class="border border-accent-200 rounded-md p-5 hover:shadow-md transition-shadow duration-300">
        <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <!-- Order Info -->
          <div class="flex-1">
            <div class="flex items-center gap-3 mb-2">
              <h3 class="text-lg font-medium text-secondary">Order #{{ order.order_number || order.id }}</h3>
              <span :class="getStatusColor(order.status)" class="text-xs font-medium px-3 py-1 rounded-full">
                {{ getStatusLabel(order.status) }}
              </span>
            </div>
            <p class="text-sm text-accent-600 mb-2">{{ formatDate(order.created_at) }}</p>
            <p class="text-sm text-secondary">{{ order.items?.length || 0 }} item(s) • <strong>₦{{ formatPrice(order.total) }}</strong></p>
          </div>

          <!-- Action Button -->
          <div class="flex-shrink-0">
            <UiButton variant="primary" :to="{ name: 'username-buying-orders-id', params: { username, id: order.order_number || order.id } }" class="whitespace-nowrap">View Details</UiButton>
          </div>
        </div>
      </li>
    </ul>

    <!-- Empty State -->
    <div v-else class="text-center py-12">
      <UiIconsCart class="w-16 h-16 text-accent-300 mx-auto mb-4" />
      <UiTypographyH3 class="text-secondary mb-2">No orders yet</UiTypographyH3>
      <UiTypographyP class="text-accent-600 mb-6">You haven't placed any orders yet. Start shopping to see your orders here.</UiTypographyP>
      <NuxtLink to="/marketplace" class="inline-block px-6 py-2 bg-secondary text-white rounded-md hover:bg-primary transition-colors duration-300">
        Browse Products
      </NuxtLink>
    </div>
  </LayoutsDashboard>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useOrdersApi, type Order } from '~/composables/useOrdersApi'

definePageMeta({
  middleware: ['auth'],
  requiresAuth: true,
  requiresVerification: true
});

useHead({
  title: 'My Orders | Kafinta',
  meta: [
    { name: 'description', content: 'View and manage your orders on Kafinta' }
  ]
});

// Order statuses
const orderStatuses = [
  { id: 'pending', label: 'Pending' },
  { id: 'processing', label: 'Processing' },
  { id: 'shipped', label: 'Shipped' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' }
];

const { getOrders } = useOrdersApi()
const username = String(useRoute().params.username)
const loadError = ref('')

// Active status filter
const activeStatus = ref('pending');

const orders = ref<Order[]>([])

// Filter orders by active status
const filteredOrders = computed(() => {
  return orders.value.filter(order => order.status === activeStatus.value);
});

// Get status color classes
function getStatusColor(status: string) {
  const colors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    shipped: 'bg-blue-100 text-blue-800',
    delivered: 'bg-green-100 text-green-800',
    completed: 'bg-green-100 text-green-800'
  };
  return colors[status] || 'bg-accent-100 text-accent-800';
}

// Get status label
function getStatusLabel(status: string) {
  const labels: Record<string, string> = {
    pending: 'Pending',
    shipped: 'Shipped',
    delivered: 'Delivered',
    completed: 'Completed'
  };
  return labels[status] || status;
}

function formatPrice(price: number | string | undefined) {
  return new Intl.NumberFormat('en-NG').format(Number(price) || 0)
}

function formatDate(date: string | undefined) {
  return date ? new Date(date).toLocaleDateString() : 'Date unavailable'
}

onMounted(async () => {
  try {
    orders.value = await getOrders()
  } catch (error: any) {
    loadError.value = error?.data?.message || error?.message || 'Unable to load orders.'
  }
})
</script>

<style scoped>
</style>


