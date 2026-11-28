<template>
  <LayoutsDashboard mode="seller" page-title="My Products">
    <div class="w-full">
      <!-- Toolbar -->
      <div class="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex items-center gap-3">
          <UiButton variant="secondary" @click="showFilterSidebar = true">
            <UiIcon name="filter" size="sm" />
            Filters
            <UiBadge v-if="activeFilterCount" severity="primary" size="small">{{ activeFilterCount }}</UiBadge>
          </UiButton>
          <p v-if="pagination && pagination.total" class="text-sm text-content-muted">
            {{ pagination.total }} {{ pagination.total === 1 ? 'product' : 'products' }}
          </p>
        </div>
        <UiButton variant="primary" :to="{ path: 'products/new' }">
          <UiIcon name="plus" size="sm" />
          List a New Product
        </UiButton>
      </div>

      <!-- Filter Sidebar Drawer -->
      <FilterSellerSidebar
        :open="showFilterSidebar"
        :categoryOptions="categoryOptions"
        :locationOptions="locationOptions"
        :subcategoryOptions="subcategoryOptions"
        :statusOptions="statusOptions"
        :stockStatusOptions="stockStatusOptions"
        :sortDirectionOptions="sortDirectionOptions"
        :initialFilters="{
          keyword: keyword,
          category: selectedCategory,
          location: selectedLocation,
          subcategory: selectedSubcategory,
          status: selectedStatus,
          stockStatus: selectedStockStatus,
          sortDirection: selectedSortDirection
        }"
        @filter-changed="onSidebarFilterChange"
        @close="showFilterSidebar = false"
      />

      <!-- Loading State -->
      <ul v-if="isLoading || isInitialLoad" class="grid gap-6 lg:grid-cols-2" aria-label="Loading products">
        <li v-for="n in 10" :key="n" class="w-full">
          <UiSkeleton height="10rem" class="w-full" />
        </li>
      </ul>

      <div v-else class="w-full">
        <!-- Error State -->
        <UiResponse
          v-if="error && products.length === 0"
          status="error"
          title="We couldn't load your products"
          :description="errorMessage"
          action-label="Try again"
          @action="loadProducts(pagination?.current_page || 1)"
        />

        <!-- Products List -->
        <ul v-else-if="products.length > 0" class="grid gap-6 lg:grid-cols-2">
          <li
            v-for="product in products"
            :key="product.id"
            class="flex h-full w-full flex-row items-center gap-4 rounded-ui border border-ui-border bg-surface p-3"
          >
            <!-- Product Image -->
            <div class="flex h-28 w-1/3 flex-shrink-0 items-center justify-center overflow-hidden rounded-ui bg-surface-muted">
              <img
                v-if="product.images && product.images.length > 0"
                :src="getImageUrl(product.images[0].path)"
                :alt="product.name"
                class="h-full w-full object-cover"
              >
              <UiIcon v-else name="image" size="lg" class="text-content-muted" />
            </div>

            <!-- Product Details -->
            <div class="flex min-w-0 flex-1 flex-col justify-between gap-3">
              <div class="min-w-0">
                <UiTypographyH3 class="truncate text-lg">{{ product.name }}</UiTypographyH3>
                <p class="mt-1 text-sm font-medium text-content-muted">₦{{ formatPrice(product.price) }}</p>
                <div class="mt-2 flex flex-wrap items-center gap-2">
                  <UiBadge :severity="productStatusSeverity(product.status)" size="small">
                    {{ productStatusLabel(product.status) }}
                  </UiBadge>
                  <UiBadge v-if="product.manage_stock" severity="secondary" size="small">
                    Stock: {{ product.stock_quantity }}
                  </UiBadge>
                </div>
              </div>

              <!-- Actions -->
              <div class="flex flex-wrap gap-2">
                <UiDropdownMenu :items="getProductActions(product)">
                  <template #trigger="{ open, toggleMenu }">
                    <UiButton
                      variant="secondary"
                      size="sm"
                      aria-haspopup="menu"
                      :aria-expanded="open"
                      @click="toggleMenu"
                    >
                      Actions
                      <UiIcon
                        name="chevron-down"
                        size="xs"
                        class="transition-transform duration-ui"
                        :class="{ 'rotate-180': open }"
                      />
                    </UiButton>
                  </template>
                </UiDropdownMenu>
              </div>
            </div>
          </li>
        </ul>

        <!-- Empty State -->
        <div v-else class="flex flex-col items-center justify-center rounded-ui border border-dashed border-ui-border bg-surface px-6 py-16 text-center">
          <div class="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-surface-muted">
            <UiIcon name="package" size="lg" class="text-content-muted" />
          </div>
          <UiTypographyH3>No products yet</UiTypographyH3>
          <UiTypographyP class="mt-2 max-w-sm text-content-muted">
            Start by creating your first product listing. You can add specifications, images, and publish when it's ready.
          </UiTypographyP>
          <UiButton variant="primary" :to="{ path: 'products/new' }" class="mt-6">
            <UiIcon name="plus" size="sm" />
            List a New Product
          </UiButton>
        </div>

        <!-- Pagination - only show if more than one page -->
        <UiPagination
          v-if="pagination && pagination.last_page > 1"
          :current-page="pagination.current_page"
          :total-pages="pagination.last_page"
          class="mt-6"
          @page-changed="handlePageChange"
        />
      </div>
    </div>

    <ModalsOverlay @closeOverlay="deleteModalOpen = false" :open="deleteModalOpen">
      <template #title>Delete Product</template>
      <div class="flex flex-col items-center gap-4 py-2">
        <div class="mb-2 flex h-24 w-24 items-center justify-center rounded-full bg-status-danger/10 ring-8 ring-status-danger/5">
          <UiIcon name="delete" size="xl" class="text-status-danger" />
        </div>
        <UiTypographyP v-if="productToDelete" class="text-center" aria-live="assertive">
          Are you sure you want to delete
          <span class="font-semibold text-content">"{{ productToDelete.name }}"</span>? This action is irreversible.
        </UiTypographyP>
        <hr class="w-full border-ui-border" />
        <div class="grid w-full grid-cols-2 gap-4">
          <UiButton variant="secondary" @click="deleteModalOpen = false">Cancel</UiButton>
          <UiButton variant="danger" :loading="isDeleting" loading-text="Deleting..." @click="deleteProduct">
            <UiIcon name="delete" size="sm" />
            Delete
          </UiButton>
        </div>
      </div>
    </ModalsOverlay>

    <!-- Add Pause Confirmation Modal -->
    <ModalsOverlay @closeOverlay="pauseModalOpen = false" :open="pauseModalOpen">
      <template #title>Pause Product</template>
      <div class="flex flex-col items-center gap-4 py-2">
        <div class="mb-2 flex h-24 w-24 items-center justify-center rounded-full bg-status-warning/10 ring-8 ring-status-warning/5">
          <UiIcon name="pause" size="xl" class="text-status-warning" />
        </div>
        <UiTypographyP class="text-center" aria-live="assertive">
          Are you sure you want to pause
          <span class="font-semibold text-content">"{{ productToPause?.name }}"</span>? It will no longer be visible to buyers until resumed.
        </UiTypographyP>
        <hr class="w-full border-ui-border" />
        <div class="grid w-full grid-cols-2 gap-4">
          <UiButton variant="secondary" @click="pauseModalOpen = false">Cancel</UiButton>
          <UiButton
            variant="primary"
            :loading="pausingProductId === productToPause?.id"
            loading-text="Pausing..."
            @click="confirmPause"
          >
            <UiIcon name="pause" size="sm" />
            Pause
          </UiButton>
        </div>
      </div>
    </ModalsOverlay>
  </LayoutsDashboard>
</template>
<script setup>
definePageMeta({
  middleware: ['auth'],
  requiresAuth: true,
  requiresVerification: true,
  requiresSeller: true
});

useHead({
  title: 'Manage Products | Kafinta',
  meta: [
    { name: 'description', content: 'Manage your product listings on Kafinta' }
  ]
});

import { ref, onMounted, watch, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useProductsApi } from '~/composables/useProductsApi'
import { useAppToast } from '~/utils/toastify'
import { useFiltersStore } from '~/stores/filters'
import { storeToRefs } from 'pinia'
import FilterSellerSidebar from '~/components/Filter/SellerSidebar.vue'
import UiIcon from '~/components/Ui/Icon.vue'
import UiButton from '~/components/Ui/Button.vue'
import UiBadge from '~/components/Ui/Badge/Index.vue'
import UiDropdownMenu from '~/components/Ui/DropdownMenu.vue'
import ModalsOverlay from '~/components/Modals/Overlay.vue'
import { productStatusLabel, productStatusSeverity } from '~/utils/productStatus'

const router = useRouter()
const route = useRoute()
const toast = useAppToast()

// Use the composable for products
const {
  products,
  isLoading,
  error,
  fetchMyProducts,
  deleteProduct: composableDeleteProduct,
  updateStatus,
  pagination
} = useProductsApi()

const filtersStore = useFiltersStore()
const { categories, locations, subcategories } = storeToRefs(filtersStore)

// State
const isDeleting = ref(false)
const deleteModalOpen = ref(false)
const productToDelete = ref(null)
const isInitialLoad = ref(true)
const showFilterSidebar = ref(false)
const pausingProductId = ref(null)
const pauseModalOpen = ref(false)
const productToPause = ref(null)

// Status filter options
const statusOptions = [
  { label: 'All', value: '' },
  { label: 'Active', value: 'active' },
  { label: 'Draft', value: 'draft' },
  { label: 'Paused', value: 'paused' },
  { label: 'Denied', value: 'denied' },
  { label: 'Out of Stock', value: 'out_of_stock' },
]
const selectedStatus = ref('')

const keyword = ref('')
const stockStatusOptions = [
  { label: 'All', value: '' },
  { label: 'In Stock', value: 'in_stock' },
  { label: 'Out of Stock', value: 'out_of_stock' },
]
const selectedStockStatus = ref('')
const sortDirectionOptions = [
  { label: 'Descending', value: 'desc' },
  { label: 'Ascending', value: 'asc' },
]
const selectedSortDirection = ref('desc')

const categoryOptions = computed(() => [
  { label: 'All', value: '' },
  ...categories.value.map(cat => ({ label: cat.name, value: cat.id }))
])
const locationOptions = computed(() => [
  { label: 'All', value: '' },
  ...locations.value.map(loc => ({ label: loc.name, value: loc.id }))
])
const subcategoryOptions = computed(() => [
  { label: 'All', value: '' },
  ...subcategories.value.map(sub => ({ label: sub.name, value: sub.id }))
])

const selectedCategory = ref('')
const selectedLocation = ref('')
const selectedSubcategory = ref('')

const activeFilterCount = computed(() => [
  keyword.value,
  selectedCategory.value,
  selectedLocation.value,
  selectedSubcategory.value,
  selectedStatus.value,
  selectedStockStatus.value
].filter(value => value !== '' && value !== null && value !== undefined).length)

const errorMessage = computed(() => (
  typeof error.value === 'string' && error.value
    ? error.value
    : 'Please check your connection and try again.'
))

const onFilterChange = async () => {
  await loadProducts(1)
  // Build query params, only including non-empty values
  const query = { ...route.query, page: 1, sort_direction: selectedSortDirection.value }
  if (selectedStatus.value) query.status = selectedStatus.value
  if (selectedStockStatus.value) query.stock_status = selectedStockStatus.value
  if (keyword.value) query.keyword = keyword.value
  if (selectedCategory.value) query.category_id = selectedCategory.value
  if (selectedLocation.value) query.location_id = selectedLocation.value
  if (selectedSubcategory.value) query.subcategory_id = selectedSubcategory.value
  router.push({ query })
}

const loadProducts = async (page = 1) => {
  isInitialLoad.value = true
  // Build params, only including non-empty values
  const params = { page, sort_direction: selectedSortDirection.value }
  if (selectedStatus.value) params.status = selectedStatus.value
  if (selectedStockStatus.value) params.stock_status = selectedStockStatus.value
  if (keyword.value) params.keyword = keyword.value
  if (selectedCategory.value) params.category_id = selectedCategory.value
  if (selectedLocation.value) params.location_id = selectedLocation.value
  if (selectedSubcategory.value) params.subcategory_id = selectedSubcategory.value
  await fetchMyProducts(params)
  isInitialLoad.value = false
}

// Watch for filter changes
watch([
  selectedStatus, selectedStockStatus, selectedSortDirection, keyword,
  selectedCategory, selectedLocation, selectedSubcategory
], async () => {
  await onFilterChange()
})

// On mount, initialize filters from query
onMounted(async () => {
  await filtersStore.fetchCategories()
  await filtersStore.fetchLocations()
  const page = parseInt(route.query.page) || 1
  if (route.query.status) selectedStatus.value = route.query.status
  if (route.query.stock_status) selectedStockStatus.value = route.query.stock_status
  if (route.query.sort_direction) selectedSortDirection.value = route.query.sort_direction
  if (route.query.keyword) keyword.value = route.query.keyword
  if (route.query.category_id) selectedCategory.value = route.query.category_id
  if (route.query.location_id) selectedLocation.value = route.query.location_id
  if (selectedCategory.value) {
    await filtersStore.fetchSubcategories(selectedCategory.value)
    if (route.query.subcategory_id) selectedSubcategory.value = route.query.subcategory_id
  }
  await loadProducts(page)
})

// Watch for page or filter changes in the URL
watch(
  () => [route.query.page, route.query.status, route.query.stock_status, route.query.sort_direction, route.query.keyword, route.query.category_id, route.query.location_id, route.query.subcategory_id],
  async ([newPage, newStatus, newStock, newSortDir, newKeyword, newCat, newLoc, newSubcat]) => {
    if (newStatus !== undefined) selectedStatus.value = newStatus
    if (newStock !== undefined) selectedStockStatus.value = newStock
    if (newSortDir !== undefined) selectedSortDirection.value = newSortDir
    if (newKeyword !== undefined) keyword.value = newKeyword
    if (newCat !== undefined) selectedCategory.value = newCat
    if (newLoc !== undefined) selectedLocation.value = newLoc
    if (selectedCategory.value) {
      await filtersStore.fetchSubcategories(selectedCategory.value)
      if (newSubcat !== undefined) selectedSubcategory.value = newSubcat
    } else {
      selectedSubcategory.value = ''
    }
    await loadProducts(parseInt(newPage) || 1)
  }
)

// Handle pagination change
const handlePageChange = (newPage) => {
  router.push({
    query: { ...route.query, page: newPage }
  })
}

// Helper functions
const getImageUrl = (url) => {
  if (!url) return ''
  if (url.startsWith('/')) {
    if (process.client) {
      return `${window.location.origin}${url}`
    }
    return url
  }
  return url
}

const formatPrice = (price) => {
  return new Intl.NumberFormat('en-NG').format(price)
}

// Actions
const editProduct = (product) => {
  const productSlug = product.slug || product.name.toLowerCase().replace(/\s+/g, '-')
  router.push({
    path: `/${route.params.username}/selling/products/${productSlug}/edit`
  })
}

const confirmDelete = (product) => {
  productToDelete.value = product
  deleteModalOpen.value = true
}

const deleteProduct = async () => {
  if (!productToDelete.value) return
  isDeleting.value = true
  const success = await composableDeleteProduct(productToDelete.value.id)
  isDeleting.value = false
  deleteModalOpen.value = false
  if (success) {
    await loadProducts(pagination.value?.current_page || 1)
  } else {
    toast.error('Failed to delete product')
  }
  productToDelete.value = null
}

const onSidebarFilterChange = async (newFilters) => {
  selectedStatus.value = newFilters.status
  selectedStockStatus.value = newFilters.stockStatus
  selectedSortDirection.value = newFilters.sortDirection
  keyword.value = newFilters.keyword
  selectedCategory.value = newFilters.category
  selectedLocation.value = newFilters.location
  selectedSubcategory.value = newFilters.subcategory
  if (selectedCategory.value) {
    await filtersStore.fetchSubcategories(selectedCategory.value)
  } else {
    filtersStore.subcategories = []
    selectedSubcategory.value = ''
  }
  // If newFilters is empty, clear all filter params from the route
  if (Object.keys(newFilters).length === 0) {
    await loadProducts(1)
    router.push({ query: { page: 1, sort_direction: selectedSortDirection.value } })
  } else {
    await onFilterChange()
  }
}

function handlePauseResume(product) {
  if (product.status === 'active') {
    productToPause.value = product
    pauseModalOpen.value = true
  } else {
    // Resume directly
    updateProductStatus(product, 'active')
  }
}

async function confirmPause() {
  if (productToPause.value) {
    await updateProductStatus(productToPause.value, 'paused')
    pauseModalOpen.value = false
    productToPause.value = null
  }
}

async function updateProductStatus(product, newStatus) {
  if (!product) return
  pausingProductId.value = product.id
  try {
    // updateStatus resolves to a boolean, not an API envelope.
    const success = await updateStatus(product.id, newStatus)
    if (success) {
      product.status = newStatus
      toast.success(newStatus === 'paused' ? 'Product paused.' : 'Product resumed.')
    } else {
      toast.error('Failed to update product status.')
    }
  } catch (e) {
    toast.error('Failed to update product status.')
  } finally {
    pausingProductId.value = null
  }
}

function getProductActions(product) {
  return [
    {
      label: 'Preview',
      icon: 'eye',
      action: () => window.open(`/marketplace/products/${product.slug}`, '_blank'),
    },
    {
      label: 'Edit',
      icon: 'edit',
      action: () => editProduct(product),
    },
    {
      label: product.status === 'active' ? 'Pause' : 'Resume',
      icon: product.status === 'active' ? 'pause' : 'play',
      action: () => handlePauseResume(product),
      disabled: pausingProductId.value === product.id,
    },
    {
      label: 'Delete',
      icon: 'delete',
      action: () => confirmDelete(product),
      danger: true,
    },
  ]
}
</script>
