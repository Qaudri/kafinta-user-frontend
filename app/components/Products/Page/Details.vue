<template>
  <div class="min-w-0">
    <template v-if="isLoading">
      <UiSkeleton height="2.5rem" class="mb-3 w-2/3" />
      <UiSkeleton height="1.5rem" class="mb-2 w-1/2" />
      <UiSkeleton height="1.5rem" class="mb-2 w-1/3" />
      <UiSkeleton height="2rem" class="mb-4 w-2/5" />
      <UiSkeleton height="3rem" class="mb-4 w-full" />
      <UiSkeleton height="2.5rem" class="w-full" />
    </template>
    <template v-else>
      <UiBreadcrumbs :model="breadcrumbItems" />
      <div class="mt-2 flex flex-wrap items-center gap-2">
        <span v-if="product?.category?.name" class="inline-flex items-center rounded-full bg-surface-muted px-3 py-1 text-xs font-medium text-content">
          {{ product.category.name }}
        </span>
        <span v-for="location in product?.locations || []" :key="location.id" class="inline-flex items-center rounded-full bg-surface-muted px-3 py-1 text-xs font-medium text-content">
          {{ location.name }}
        </span>
        <span v-if="product?.subcategory?.name" class="inline-flex items-center rounded-full bg-surface-muted px-3 py-1 text-xs font-medium text-content">
          {{ product.subcategory.name }}
        </span>
      </div>

      <h1 class="mt-3 text-2xl font-semibold tracking-tight text-content sm:text-3xl">{{ product?.name || 'N/A' }}</h1>
      <p class="mt-2 flex flex-wrap items-center gap-2 text-sm text-content-muted">
        <span>Listed by</span>
        <span class="font-medium text-content">{{ product?.user?.name || 'Seller' }}</span>
      </p>

      <div class="my-4 flex flex-wrap items-center gap-3">
        <ProductsReviewStars :review="Number(product?.review_summary?.overall_rating || product?.rating || product?.average_rating || 0)" />
        <p class="text-sm text-content-muted">
          {{ Number(product?.review_summary?.review_count || product?.review_count || product?.reviews_count || 0) }} review{{ Number(product?.review_summary?.review_count || product?.review_count || product?.reviews_count || 0) !== 1 ? 's' : '' }}
        </p>
      </div>

      <div class="rounded-ui border border-ui-border bg-surface p-4 sm:p-5">
        <div class="flex items-end gap-3 flex-wrap">
          <p class="m-0 text-2xl font-semibold text-content sm:text-3xl">
            ₦{{ formatPrice(product?.price) }}
          </p>
          <p v-if="product?.previous_price && product?.previous_price !== product?.price" class="text-content-muted line-through">
            ₦{{ formatPrice(product?.previous_price) }}
          </p>
          <span v-if="product?.discount || (product?.previous_price && product?.previous_price > product?.price)" class="inline-flex items-center rounded-ui-sm bg-status-danger-solid px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-white">
            Sale
          </span>
        </div>
        <p v-if="product?.discount || (product?.previous_price && product?.previous_price > product?.price)" class="mt-2 text-sm text-status-danger">
          {{ product?.discount || Math.round(((Number(product?.previous_price || 0) - Number(product?.price || 0)) / Number(product?.previous_price || 1)) * 100) }}% off
        </p>
      </div>

      <div v-if="product?.description" class="mt-5 rounded-ui border border-ui-border bg-surface-muted p-4 text-sm text-content">
        {{ product.description }}
      </div>

      <div v-if="product?.manage_stock" class="mt-4 text-sm text-content-muted">
        Stock available: <span class="font-medium text-content">{{ product?.stock_quantity ?? 0 }}</span>
      </div>

      <hr class="mt-5 border-ui-border" />
      <form @submit.prevent="handleAddToCart" class="mt-5 grid gap-5">
        <div class="flex flex-wrap items-end gap-4">
          <FormQuantityInput v-model="quantity" />
          <FormButton
            :loading="isAddingToCart"
            :disabled="isAddingToCart"
            loading-text="Adding..."
            class="h-11 items-center gap-3"
          >
            <UiIcon name="cart" size="sm" />Add to cart
          </FormButton>
        </div>
      </form>
    </template>
  </div>
</template>
<script setup>
import { ref, computed } from 'vue'
import { useCartApi } from '~/composables/useCartApi'
import { useAppToast } from '~/utils/toastify'
import ProductsReviewStars from '~/components/Products/Review/Stars.vue'

const props = defineProps({
  product: Object,
  isLoading: Boolean
});

const { addToCart } = useCartApi()
const toast = useAppToast()

const quantity = ref(1)
const isAddingToCart = ref(false)

const breadcrumbItems = computed(() => {
  if (!props.product) return []

  const items = []

  // Add each room as an independent product filter.
  for (const location of props.product.locations || []) {
    items.push({
      label: location.name,
      route: {
        path: '/marketplace/products',
        query: {
          location: location.slug,
          location_id: location.id
        }
      }
    })
  }

  // Add category if available
  if (props.product.category?.name) {
    items.push({
      label: props.product.category.name,
      route: {
        path: '/marketplace/products',
        query: {
          category_id: props.product.category.id,
          category: props.product.category.slug
        }
      }
    })
  }

  // Add subcategory if available
  if (props.product.subcategory?.name) {
    items.push({
      label: props.product.subcategory.name,
      route: {
        path: '/marketplace/products',
        query: {
          ...(props.product.category?.id && { category_id: props.product.category.id }),
          ...(props.product.category?.slug && { category: props.product.category.slug }),
          ...(props.product.subcategory?.slug && { subcategory: props.product.subcategory.slug }),
          ...(props.product.locations?.length && {
            'location_id[]': props.product.locations.map(location => location.id)
          })
        }
      }
    })
  }

  // Add Products page
  items.push({
    label: 'Products',
    route: {
      path: '/marketplace/products',
      query: {
        ...(props.product.category?.id && { category_id: props.product.category.id }),
        ...(props.product.category?.slug && { category: props.product.category.slug }),
        ...(props.product.subcategory?.slug && { subcategory: props.product.subcategory.slug }),
        ...(props.product.locations?.length && {
          'location_id[]': props.product.locations.map(location => location.id)
        })
      }
    }
  })

  // Add current product as active item
  items.push({
    label: props.product.name,
    active: true
  })

  return items
})

function formatPrice(value) {
  return new Intl.NumberFormat('en-NG', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(Number(value || 0))
}

async function handleAddToCart() {
  if (!props.product || !props.product.id) {
    toast.error('Product information is missing')
    return
  }

  isAddingToCart.value = true
  const startedAt = Date.now()
  try {
    await addToCart(props.product.id, quantity.value, undefined, props.product)
    quantity.value = 1
  } catch (error) {
    console.error('Error adding to cart:', error)
  } finally {
    const remainingTime = 300 - (Date.now() - startedAt)
    if (remainingTime > 0) {
      await new Promise(resolve => setTimeout(resolve, remainingTime))
    }
    isAddingToCart.value = false
  }
}
</script>