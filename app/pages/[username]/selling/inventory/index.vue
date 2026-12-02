<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useAuthStore } from '~/stores/auth'
import {
  useInventoryApi,
  type InventorySummary,
  type StockPage,
  type StockProduct,
  type StockVariant
} from '~/composables/useInventoryApi'
import { useAppToast } from '~/utils/toastify'

definePageMeta({
  middleware: ['auth'],
  requiresAuth: true,
  requiresVerification: true,
  requiresSeller: true
})

useHead({
  title: 'Inventory | Kafinta',
  meta: [{ name: 'description', content: 'Track and adjust product inventory on Kafinta' }]
})

type InventoryView = 'all' | 'low' | 'products' | 'variants'
type InventoryRow = {
  key: string
  type: 'product' | 'variant'
  id: number
  name: string
  productName?: string
  stock: number
  status?: string
}

const authStore = useAuthStore()
const toast = useAppToast()
const {
  fetchSummary,
  fetchProducts,
  fetchLowStockProducts,
  fetchOutOfStockProducts,
  fetchOutOfStockVariants,
  adjustProductStock,
  adjustVariantStock,
  bulkAdjust
} = useInventoryApi()

const summary = ref<InventorySummary | null>(null)
const products = ref<StockProduct[]>([])
const lowStockProducts = ref<StockProduct[]>([])
const outOfStockProducts = ref<StockProduct[]>([])
const outOfStockVariants = ref<StockVariant[]>([])
const selectedView = ref<InventoryView>('low')
const productsPage = ref(1)
const productsLastPage = ref(1)
const productsTotal = ref(0)
const lowStockPage = ref(1)
const lowStockLastPage = ref(1)
const lowStockTotal = ref(0)
const isLoading = ref(true)
const isRefreshing = ref(false)
const summaryError = ref('')
const listError = ref('')
const actionError = ref('')
const selectedKeys = ref<Set<string>>(new Set())
const bulkQuantity = ref('')
const isBulkAdjusting = ref(false)
const isAdjusting = ref<string | null>(null)
const adjustmentForms = reactive<Record<string, { quantity: string; reason: string }>>({})

const username = computed(() => authStore.user?.username || 'user')

const rows = computed<InventoryRow[]>(() => {
  if (selectedView.value === 'all') {
    return products.value
      .filter(product => product.manage_stock)
      .map(product => ({
        key: `product:${product.id}`,
        type: 'product',
        id: product.id,
        name: product.name,
        stock: Number(product.stock_quantity) || 0,
        status: product.status
      }))
  }

  if (selectedView.value === 'products') {
    return outOfStockProducts.value.map(product => ({
      key: `product:${product.id}`,
      type: 'product',
      id: product.id,
      name: product.name,
      stock: Number(product.stock_quantity) || 0,
      status: product.status
    }))
  }

  if (selectedView.value === 'variants') {
    return outOfStockVariants.value.map(variant => ({
      key: `variant:${variant.id}`,
      type: 'variant',
      id: variant.id,
      name: variant.name,
      productName: variant.product?.name,
      stock: Number(variant.stock_quantity) || 0
    }))
  }

  return lowStockProducts.value.map(product => ({
    key: `product:${product.id}`,
    type: 'product',
    id: product.id,
    name: product.name,
    stock: Number(product.stock_quantity) || 0,
    status: product.status
  }))
})

const selectedRows = computed(() => rows.value.filter(row => selectedKeys.value.has(row.key)))
const tabs: Array<{ value: InventoryView; label: string }> = [
  { value: 'all', label: 'All products' },
  { value: 'low', label: 'Low stock' },
  { value: 'products', label: 'Out-of-stock products' },
  { value: 'variants', label: 'Out-of-stock variants' }
]

function messageFromError(error: any, fallback: string) {
  return error?.data?.message || error?.message || fallback
}

function adjustmentFor(row: InventoryRow) {
  return adjustmentForms[row.key]
}

watch(rows, currentRows => {
  for (const row of currentRows) {
    if (!adjustmentForms[row.key]) {
      adjustmentForms[row.key] = { quantity: '', reason: 'Manual adjustment' }
    }
  }
}, { immediate: true })

async function changeView(view: InventoryView) {
  selectedView.value = view
  selectedKeys.value.clear()
  actionError.value = ''
  isRefreshing.value = true
  await refreshCurrentList()
  isRefreshing.value = false
}

async function loadProducts(page = 1) {
  const result: StockPage<StockProduct> = await fetchProducts(page)
  products.value = result.items
  productsPage.value = result.currentPage
  productsLastPage.value = result.lastPage
  productsTotal.value = result.total
  selectedKeys.value.clear()
}

function toggleSelection(key: string) {
  const next = new Set(selectedKeys.value)
  if (next.has(key)) next.delete(key)
  else next.add(key)
  selectedKeys.value = next
}

function toggleAllVisible() {
  selectedKeys.value = selectedKeys.value.size === rows.value.length
    ? new Set()
    : new Set(rows.value.map(row => row.key))
}

function parseAdjustment(value: string) {
  if (!/^-?\d+$/.test(value.trim())) return null
  const quantity = Number(value)
  return Number.isSafeInteger(quantity) && quantity !== 0 ? quantity : null
}

async function loadLowStock(page = 1) {
  const result = await fetchLowStockProducts(page)
  lowStockProducts.value = result.items
  lowStockPage.value = result.currentPage
  lowStockLastPage.value = result.lastPage
  lowStockTotal.value = result.total
  selectedKeys.value.clear()
}

async function refreshSummary() {
  summary.value = await fetchSummary()
  summaryError.value = ''
}

async function refreshCurrentList() {
  listError.value = ''
  try {
    if (selectedView.value === 'low') {
      await loadLowStock(lowStockPage.value)
    } else if (selectedView.value === 'all') {
      await loadProducts(productsPage.value)
    } else if (selectedView.value === 'products') {
      outOfStockProducts.value = await fetchOutOfStockProducts()
      selectedKeys.value.clear()
    } else {
      outOfStockVariants.value = await fetchOutOfStockVariants()
      selectedKeys.value.clear()
    }
  } catch (error) {
    listError.value = messageFromError(error, 'Unable to load inventory items.')
  }
}

async function refreshAll() {
  isRefreshing.value = true
  actionError.value = ''
  const results = await Promise.allSettled([refreshSummary(), refreshCurrentList()])
  if (results[0].status === 'rejected') {
    summaryError.value = messageFromError(results[0].reason, 'Unable to load inventory summary.')
  }
  isRefreshing.value = false
}

async function submitAdjustment(row: InventoryRow) {
  const form = adjustmentFor(row)
  const quantity = parseAdjustment(form.quantity)
  if (quantity === null) {
    actionError.value = 'Enter a non-zero whole number for the stock change.'
    return
  }
  if (row.stock + quantity < 0) {
    actionError.value = 'The adjustment cannot reduce stock below zero.'
    return
  }

  actionError.value = ''
  isAdjusting.value = row.key
  try {
    if (row.type === 'product') {
      await adjustProductStock(row.id, quantity, form.reason.trim() || 'Manual adjustment')
    } else {
      await adjustVariantStock(row.id, quantity, form.reason.trim() || 'Manual adjustment')
    }
    toast.success('Stock adjusted successfully')
    form.quantity = ''
    await refreshAll()
  } catch (error) {
    actionError.value = messageFromError(error, 'Unable to adjust stock.')
  } finally {
    isAdjusting.value = null
  }
}

async function submitBulkAdjustment() {
  const quantity = parseAdjustment(bulkQuantity.value)
  if (quantity === null) {
    actionError.value = 'Enter a non-zero whole number for the bulk stock change.'
    return
  }
  if (selectedRows.value.some(row => row.stock + quantity < 0)) {
    actionError.value = 'The adjustment cannot reduce any selected item below zero.'
    return
  }
  if (!selectedRows.value.length) return

  actionError.value = ''
  isBulkAdjusting.value = true
  try {
    await bulkAdjust(selectedRows.value.map(row => ({
      type: row.type,
      id: row.id,
      quantity
    })))
    toast.success(`Stock adjusted for ${selectedRows.value.length} item(s)`)
    bulkQuantity.value = ''
    selectedKeys.value.clear()
    await refreshAll()
  } catch (error) {
    actionError.value = messageFromError(error, 'Unable to apply bulk stock adjustment.')
  } finally {
    isBulkAdjusting.value = false
  }
}

async function changeLowStockPage(page: number) {
  if (page < 1 || page > lowStockLastPage.value) return
  isRefreshing.value = true
  try {
    await loadLowStock(page)
    listError.value = ''
  } catch (error) {
    listError.value = messageFromError(error, 'Unable to load low-stock products.')
  } finally {
    isRefreshing.value = false
  }
}

async function changeProductsPage(page: number) {
  if (page < 1 || page > productsLastPage.value) return
  isRefreshing.value = true
  try {
    await loadProducts(page)
    listError.value = ''
  } catch (error) {
    listError.value = messageFromError(error, 'Unable to load products.')
  } finally {
    isRefreshing.value = false
  }
}

onMounted(async () => {
  isLoading.value = true
  const [summaryResult, lowStockResult] = await Promise.allSettled([
    fetchSummary(),
    fetchLowStockProducts()
  ])
  if (summaryResult.status === 'fulfilled') summary.value = summaryResult.value
  else summaryError.value = messageFromError(summaryResult.reason, 'Unable to load inventory summary.')

  if (lowStockResult.status === 'fulfilled') {
    lowStockProducts.value = lowStockResult.value.items
    lowStockPage.value = lowStockResult.value.currentPage
    lowStockLastPage.value = lowStockResult.value.lastPage
    lowStockTotal.value = lowStockResult.value.total
  } else {
    listError.value = messageFromError(lowStockResult.reason, 'Unable to load low-stock products.')
  }
  isLoading.value = false
})
</script>

<template>
  <LayoutsDashboard mode="seller" page-title="Inventory">
    <div class="space-y-8">
      <header class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 class="text-2xl font-semibold tracking-tight text-content">Inventory</h1>
          <p class="mt-1 text-sm text-content-muted">Track stock levels and make inventory adjustments.</p>
        </div>
        <UiButton variant="outline" :loading="isRefreshing" loading-text="Refreshing..." @click="refreshAll">
          <UiIcon name="refresh" size="sm" />
          Refresh
        </UiButton>
      </header>

      <p v-if="summaryError" class="rounded-ui border border-status-danger/30 bg-status-danger/10 p-4 text-sm text-status-danger" role="alert">
        {{ summaryError }}
      </p>

      <section v-if="summary" aria-label="Inventory summary" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div class="rounded-ui border border-ui-border bg-surface p-5">
          <p class="text-sm text-content-muted">Products</p>
          <p class="mt-2 text-2xl font-semibold text-content">{{ summary.total_products }}</p>
          <p class="mt-1 text-xs text-content-muted">{{ summary.products_in_stock }} in stock</p>
        </div>
        <div class="rounded-ui border border-ui-border bg-surface p-5">
          <p class="text-sm text-content-muted">Products out of stock</p>
          <p class="mt-2 text-2xl font-semibold text-content">{{ summary.products_out_of_stock }}</p>
        </div>
        <div class="rounded-ui border border-ui-border bg-surface p-5">
          <p class="text-sm text-content-muted">Tracked variants</p>
          <p class="mt-2 text-2xl font-semibold text-content">{{ summary.total_variants }}</p>
          <p class="mt-1 text-xs text-content-muted">{{ summary.variants_in_stock }} in stock</p>
        </div>
        <div class="rounded-ui border border-ui-border bg-surface p-5">
          <p class="text-sm text-content-muted">Variants out of stock</p>
          <p class="mt-2 text-2xl font-semibold text-content">{{ summary.variants_out_of_stock }}</p>
        </div>
      </section>

      <div v-if="actionError" class="rounded-ui border border-status-danger/30 bg-status-danger/10 p-4 text-sm text-status-danger" role="alert">
        {{ actionError }}
      </div>

      <section class="overflow-hidden rounded-ui border border-ui-border bg-surface">
        <div class="flex flex-wrap items-center justify-between gap-4 border-b border-ui-border px-4 py-4 sm:px-6">
          <div class="flex flex-wrap gap-2" role="tablist" aria-label="Inventory lists">
            <button
              v-for="tab in tabs"
              :key="tab.value"
              type="button"
              role="tab"
              :aria-selected="selectedView === tab.value"
              class="rounded-ui px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              :class="selectedView === tab.value ? 'bg-brand/10 text-brand' : 'text-content-muted hover:bg-surface-muted hover:text-content'"
              @click="changeView(tab.value)"
            >
              {{ tab.label }}
            </button>
          </div>
          <div v-if="selectedRows.length" class="flex flex-wrap items-end gap-3">
            <p class="pb-2 text-sm text-content-muted">{{ selectedRows.length }} selected</p>
            <FormInput
              v-model:inputValue="bulkQuantity"
              label="Bulk change"
              type="number"
              step="1"
              extra-class="w-32"
              :disabled="isBulkAdjusting"
            />
            <UiButton
              variant="primary"
              :loading="isBulkAdjusting"
              loading-text="Applying..."
              @click="submitBulkAdjustment"
            >
              Apply
            </UiButton>
          </div>
        </div>

        <p v-if="listError" class="m-4 rounded-ui border border-status-danger/30 bg-status-danger/10 p-4 text-sm text-status-danger" role="alert">
          {{ listError }}
        </p>

        <div v-if="isLoading" class="space-y-3 p-6" role="status">
          <UiSkeleton v-for="n in 4" :key="n" height="3.5rem" />
          <span class="sr-only">Loading inventory...</span>
        </div>

        <div v-else-if="!listError && !rows.length" class="px-6 py-12 text-center">
          <span class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-surface-muted text-content-muted">
            <UiIcon name="package" size="md" />
          </span>
          <h2 class="mt-4 font-semibold text-content">No items in this view</h2>
          <p class="mt-1 text-sm text-content-muted">
            {{ selectedView === 'low' ? 'There are no products currently marked as low stock.' : selectedView === 'all' ? 'No products currently have stock tracking enabled.' : 'Everything in this category is currently in stock.' }}
          </p>
        </div>

        <div v-else-if="!listError" class="overflow-x-auto">
          <table class="w-full min-w-[54rem] text-left text-sm">
            <thead class="bg-surface-muted text-xs uppercase tracking-wide text-content-muted">
              <tr>
                <th scope="col" class="w-12 px-4 py-3">
                  <input
                    type="checkbox"
                    :checked="rows.length > 0 && selectedRows.length === rows.length"
                    :aria-label="selectedRows.length === rows.length ? 'Clear selection' : 'Select all visible items'"
                    class="h-4 w-4 rounded border-ui-border text-brand focus:ring-brand"
                    @change="toggleAllVisible"
                  />
                </th>
                <th scope="col" class="px-4 py-3">Item</th>
                <th scope="col" class="px-4 py-3">Available stock</th>
                <th scope="col" class="px-4 py-3">Adjustment</th>
                <th scope="col" class="px-4 py-3">Reason</th>
                <th scope="col" class="px-4 py-3"><span class="sr-only">Save adjustment</span></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-ui-border">
              <tr v-for="row in rows" :key="row.key">
                <td class="px-4 py-4">
                  <input
                    type="checkbox"
                    :checked="selectedKeys.has(row.key)"
                    :aria-label="`Select ${row.productName ? `${row.productName} - ` : ''}${row.name}`"
                    class="h-4 w-4 rounded border-ui-border text-brand focus:ring-brand"
                    @change="toggleSelection(row.key)"
                  />
                </td>
                <td class="px-4 py-4">
                  <p class="font-medium text-content">{{ row.name }}</p>
                  <p v-if="row.productName" class="mt-0.5 text-xs text-content-muted">Variant of {{ row.productName }}</p>
                  <p v-else-if="row.status" class="mt-0.5 text-xs capitalize text-content-muted">{{ row.status.replace(/_/g, ' ') }}</p>
                </td>
                <td class="px-4 py-4 font-medium text-content">{{ row.stock }}</td>
                <td class="w-36 px-4 py-4">
                  <FormInput
                    v-model:inputValue="adjustmentFor(row).quantity"
                    :label="`Change for ${row.name}`"
                    type="number"
                    step="1"
                    extra-class="w-32"
                    :disabled="isAdjusting === row.key"
                  />
                </td>
                <td class="w-56 px-4 py-4">
                  <FormInput
                    v-model:inputValue="adjustmentFor(row).reason"
                    :label="`Reason for ${row.name}`"
                    :disabled="isAdjusting === row.key"
                  />
                </td>
                <td class="px-4 py-4 text-right">
                  <UiButton
                    variant="outline"
                    size="sm"
                    :loading="isAdjusting === row.key"
                    loading-text="Saving..."
                    @click="submitAdjustment(row)"
                  >
                    Save
                  </UiButton>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <footer v-if="(selectedView === 'low' && lowStockLastPage > 1) || (selectedView === 'all' && productsLastPage > 1)" class="flex items-center justify-between border-t border-ui-border px-4 py-3 sm:px-6">
          <p class="text-sm text-content-muted">
            <template v-if="selectedView === 'low'">
              Page {{ lowStockPage }} of {{ lowStockLastPage }} · {{ lowStockTotal }} low-stock products
            </template>
            <template v-else>
              Page {{ productsPage }} of {{ productsLastPage }} · {{ productsTotal }} products
            </template>
          </p>
          <div class="flex gap-2">
            <UiButton
              variant="outline"
              size="sm"
              :disabled="(selectedView === 'low' ? lowStockPage <= 1 : productsPage <= 1) || isRefreshing"
              @click="selectedView === 'low' ? changeLowStockPage(lowStockPage - 1) : changeProductsPage(productsPage - 1)"
            >
              Previous
            </UiButton>
            <UiButton
              variant="outline"
              size="sm"
              :disabled="(selectedView === 'low' ? lowStockPage >= lowStockLastPage : productsPage >= productsLastPage) || isRefreshing"
              @click="selectedView === 'low' ? changeLowStockPage(lowStockPage + 1) : changeProductsPage(productsPage + 1)"
            >
              Next
            </UiButton>
          </div>
        </footer>
      </section>
    </div>
  </LayoutsDashboard>
</template>
