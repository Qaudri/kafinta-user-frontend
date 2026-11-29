<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useOrdersApi, type Order } from '~/composables/useOrdersApi'

definePageMeta({
  middleware: ['auth'],
  requiresAuth: true,
  requiresVerification: true,
  requiresSeller: true
})

useHead({
  title: 'Manage Orders | Kafinta',
  meta: [
    { name: 'description', content: 'Manage your customer orders on Kafinta' }
  ]
})

const { getSellerOrders, updateSellerOrderStatus } = useOrdersApi()
const filters = ['pending', 'processing', 'shipped', 'delivered', 'completed', 'cancelled'] as const
const statusOptions = ['pending', 'processing', 'shipped', 'delivered', 'completed', 'cancelled'] as const

const activeFilter = ref<string>('pending')
const orders = ref<Order[]>([])
const isLoading = ref(true)
const error = ref('')

const filteredOrders = computed(() => orders.value.filter(order => order.status === activeFilter.value))

function countByStatus(status: string): number {
  return orders.value.filter(order => order.status === status).length
}

function formatPrice(price: number | string | undefined): string {
  return new Intl.NumberFormat('en-NG').format(Number(price) || 0)
}

function formatDate(date: string | undefined): string {
  return date ? new Date(date).toLocaleDateString() : 'Date unavailable'
}

function statusSeverity(status: string): 'success' | 'danger' | 'warning' | 'info' | 'secondary' {
  switch (String(status).toLowerCase()) {
    case 'completed':
    case 'delivered':
      return 'success'
    case 'cancelled':
      return 'danger'
    case 'shipped':
    case 'processing':
      return 'info'
    case 'pending':
      return 'warning'
    default:
      return 'secondary'
  }
}

async function updateStatus(order: Order) {
  error.value = ''
  try {
    await updateSellerOrderStatus(order.id, order.status)
  } catch (err: any) {
    error.value = err?.data?.message || err?.message || 'Unable to update order status.'
  }
}

async function loadOrders() {
  isLoading.value = true
  error.value = ''
  try {
    orders.value = await getSellerOrders()
  } catch (err: any) {
    error.value = err?.data?.message || err?.message || 'Unable to load orders.'
  } finally {
    isLoading.value = false
  }
}

onMounted(loadOrders)
</script>

<template>
  <LayoutsDashboard mode="seller" page-title="Orders Overview">
    <!-- Status Filter Tabs -->
    <div
      role="tablist"
      aria-label="Order status filters"
      class="mb-6 flex w-full gap-1 overflow-x-auto rounded-ui border border-ui-border bg-surface p-1"
    >
      <button
        v-for="filter in filters"
        :key="filter"
        type="button"
        role="tab"
        :aria-selected="activeFilter === filter"
        @click="activeFilter = filter"
        :class="activeFilter === filter
          ? 'bg-brand text-brand-foreground font-medium'
          : 'text-content-muted hover:bg-surface-muted hover:text-content'"
        class="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-ui-sm px-4 py-2 text-sm capitalize transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        <span>{{ filter }}</span>
        <span
          class="rounded-full px-1.5 py-0.5 text-xs leading-none"
          :class="activeFilter === filter ? 'bg-brand-foreground/15 text-brand-foreground' : 'bg-surface-muted text-content-muted'"
        >
          {{ countByStatus(filter) }}
        </span>
      </button>
    </div>

    <!-- Error State -->
    <div v-if="error" class="mb-6">
      <UiResponse
        status="error"
        title="Unable to load orders"
        :description="error"
        action-label="Try again"
        @action="loadOrders"
      />
    </div>

    <!-- Loading Skeletons -->
    <div v-if="isLoading" class="grid w-full grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
      <div v-for="n in 6" :key="`order-skel-${n}`" class="rounded-ui border border-ui-border bg-surface p-5 space-y-4">
        <UiSkeleton height="1.25rem" width="50%" />
        <UiSkeleton height="4rem" />
        <UiSkeleton height="2.5rem" />
      </div>
    </div>

    <!-- Orders Grid -->
    <ul v-else-if="filteredOrders.length" class="grid w-full grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
      <li
        v-for="order in filteredOrders"
        :key="order.id"
        class="flex flex-col justify-between gap-4 rounded-ui border border-ui-border bg-surface p-5"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <p class="truncate text-base font-semibold text-content">
              Order #{{ order.order_number || order.id }}
            </p>
            <p class="mt-0.5 text-xs text-content-muted">{{ formatDate(order.created_at) }}</p>
          </div>
          <UiBadge :severity="statusSeverity(order.status)" size="normal" class="shrink-0 capitalize">
            {{ order.status }}
          </UiBadge>
        </div>

        <dl class="grid grid-cols-2 gap-4 border-y border-ui-border py-3 text-sm">
          <div>
            <dt class="text-xs text-content-muted">Items</dt>
            <dd class="mt-0.5 font-medium text-content">{{ order.items?.length || 0 }}</dd>
          </div>
          <div>
            <dt class="text-xs text-content-muted">Your total</dt>
            <dd class="mt-0.5 font-semibold text-content">₦{{ formatPrice(order.seller_subtotal ?? order.total ?? 0) }}</dd>
          </div>
        </dl>

        <div>
          <label :for="`status-${order.id}`" class="mb-1.5 block text-xs font-medium text-content-muted">
            Update Status
          </label>
          <select
            :id="`status-${order.id}`"
            v-model="order.status"
            @change="updateStatus(order)"
            class="min-h-10 w-full rounded-ui border border-ui-border bg-surface px-3 py-2 text-sm capitalize text-content outline-none transition-colors duration-fast hover:border-ui-border-strong focus:border-brand focus-visible:ring-2 focus-visible:ring-brand/20"
          >
            <option v-for="statusOption in statusOptions" :key="statusOption" :value="statusOption">
              {{ statusOption }}
            </option>
          </select>
        </div>
      </li>
    </ul>

    <!-- Empty State -->
    <div v-else class="flex flex-col items-center justify-center rounded-ui border border-ui-border bg-surface px-6 py-14 text-center">
      <div class="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-surface-muted text-content-muted">
        <UiIcon name="orders" size="md" />
      </div>
      <p class="text-base font-medium text-content">No {{ activeFilter }} orders</p>
      <p class="mt-1 text-sm text-content-muted">Orders with this status will appear here.</p>
    </div>
  </LayoutsDashboard>
</template>
