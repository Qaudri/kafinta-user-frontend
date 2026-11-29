<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '~/stores/auth'
import { useProductsApi } from '~/composables/useProductsApi'
import { useOrdersApi, type Order } from '~/composables/useOrdersApi'

definePageMeta({
  middleware: ['auth'],
  requiresAuth: true,
  requiresVerification: true,
  requiresSeller: true
})

useHead({
  title: 'Seller Dashboard | Kafinta',
  meta: [
    { name: 'description', content: 'Your seller dashboard on Kafinta - manage products, track orders, and view earnings' }
  ]
})

const router = useRouter()
const authStore = useAuthStore()
const { products, pagination, isLoading: isLoadingProducts, fetchMyProducts } = useProductsApi()
const { getSellerOrders } = useOrdersApi()

const orders = ref<Order[]>([])
const isLoadingOrders = ref(true)

const username = computed(() => authStore.user?.username || 'user')

const activeOrders = computed(() =>
  orders.value.filter(o => ['pending', 'processing', 'shipped'].includes(String(o.status).toLowerCase()))
)
const completedOrders = computed(() =>
  orders.value.filter(o => ['completed', 'delivered'].includes(String(o.status).toLowerCase()))
)
const totalEarnings = computed(() => {
  // Seller orders expose the seller's share as seller_subtotal; total only
  // exists on buyer order payloads.
  const sum = completedOrders.value.reduce(
    (acc, o) => acc + (Number(o.seller_subtotal ?? o.total) || 0),
    0
  )
  return new Intl.NumberFormat('en-NG').format(sum)
})

const stats = computed(() => [
  {
    label: 'Your Products',
    value: pagination.value?.total ?? products.value.length,
    icon: 'package' as const
  },
  {
    label: 'Active Orders',
    value: activeOrders.value.length,
    icon: 'clock' as const
  },
  {
    label: 'Completed Orders',
    value: completedOrders.value.length,
    icon: 'circle-check' as const
  },
  {
    label: 'Total Earnings',
    value: `₦${totalEarnings.value}`,
    icon: 'wallet' as const
  }
])

onMounted(async () => {
  fetchMyProducts({ per_page: 6 }).catch(() => {})
  try {
    orders.value = await getSellerOrders()
  } catch {
    orders.value = []
  } finally {
    isLoadingOrders.value = false
  }
})
</script>

<template>
  <LayoutsDashboard mode="seller" page-title="Seller Dashboard">
    <!-- KPI Overview Grid -->
    <section aria-label="Store metrics" class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div
        v-for="stat in stats"
        :key="stat.label"
        class="flex items-center gap-4 rounded-ui border border-ui-border bg-surface p-5"
      >
        <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-ui bg-brand/15 text-brand">
          <UiIcon :name="stat.icon" size="md" />
        </div>
        <div class="min-w-0">
          <p class="text-xs font-medium text-content-muted">{{ stat.label }}</p>
          <p class="mt-0.5 truncate text-2xl font-semibold text-content">{{ stat.value }}</p>
        </div>
      </div>
    </section>

    <!-- Active Orders Section -->
    <section class="mt-8">
      <div class="flex items-center justify-between gap-4">
        <div>
          <h2 class="text-lg font-semibold text-content">Active Orders</h2>
          <p class="text-sm text-content-muted">Orders waiting for processing or delivery</p>
        </div>
        <UiButton
          variant="outline"
          size="sm"
          :to="{ name: 'username-selling-orders', params: { username } }"
        >
          See all
          <UiIcon name="arrow-right" size="xs" />
        </UiButton>
      </div>

      <div v-if="isLoadingOrders" class="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        <div v-for="n in 3" :key="`order-skel-${n}`" class="rounded-ui border border-ui-border bg-surface p-5 space-y-4">
          <UiSkeleton height="10rem" />
          <UiSkeleton height="1.25rem" width="60%" />
          <UiSkeleton height="2.25rem" />
        </div>
      </div>

      <ul v-else-if="activeOrders.length" class="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        <OrdersCard
          v-for="order in activeOrders.slice(0, 3)"
          :key="order.id"
          :order-number="order.order_number || order.id"
          :quantity="order.items?.length || 1"
          :price="order.total"
          :date="order.created_at"
          :status="order.status"
          @clicked="router.push({ name: 'username-selling-orders', params: { username } })"
        />
      </ul>

      <div v-else class="mt-4 flex flex-col items-center justify-center rounded-ui border border-ui-border bg-surface px-6 py-10 text-center">
        <div class="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-surface-muted text-content-muted">
          <UiIcon name="orders" size="md" />
        </div>
        <p class="text-sm font-medium text-content">No active orders</p>
        <p class="mt-1 text-xs text-content-muted">New customer orders will appear here.</p>
      </div>
    </section>

    <!-- Top Products Section -->
    <section class="mt-8">
      <div class="flex items-center justify-between gap-4">
        <div>
          <h2 class="text-lg font-semibold text-content">Your Products</h2>
          <p class="text-sm text-content-muted">Recently updated listings in your store</p>
        </div>
        <div class="flex items-center gap-2">
          <UiButton
            variant="primary"
            size="sm"
            :to="{ name: 'username-selling-products-new', params: { username } }"
          >
            <UiIcon name="plus" size="xs" />
            Add Product
          </UiButton>
          <UiButton
            variant="outline"
            size="sm"
            :to="{ name: 'username-selling-products', params: { username } }"
          >
            See all
            <UiIcon name="arrow-right" size="xs" />
          </UiButton>
        </div>
      </div>

      <div v-if="isLoadingProducts" class="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        <ProductsCard v-for="n in 3" :key="`prod-skel-${n}`" :skeleton="true" />
      </div>

      <ul v-else-if="products.length" class="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        <ProductsCard
          v-for="product in products.slice(0, 3)"
          :key="product.id"
          :slug="product.slug"
          :name="product.name"
          :price="Number(product.price)"
          :discount-price="product.previous_price ? Number(product.previous_price) : undefined"
          :image="product.images?.[0]?.url || ''"
          :rating="product.average_rating"
          :review-count="product.review_count || 0"
          :sales-count="product.sales_count || 0"
          :locations="product.locations"
        />
      </ul>

      <div v-else class="mt-4 flex flex-col items-center justify-center rounded-ui border border-ui-border bg-surface px-6 py-10 text-center">
        <div class="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-surface-muted text-content-muted">
          <UiIcon name="package" size="md" />
        </div>
        <p class="text-sm font-medium text-content">No products listed yet</p>
        <p class="mt-1 text-xs text-content-muted">Create your first product listing to start selling.</p>
        <UiButton
          variant="primary"
          size="sm"
          class="mt-4"
          :to="{ name: 'username-selling-products-new', params: { username } }"
        >
          Create Product
        </UiButton>
      </div>
    </section>
  </LayoutsDashboard>
</template>
