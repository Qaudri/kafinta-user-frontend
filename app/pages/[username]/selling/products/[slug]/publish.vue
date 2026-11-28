<template>
  <LayoutsDashboard mode="seller" page-title="Publish Product">
    <UiStepper
      :steps="stepperSteps"
      :currentStep="3"
      :isEnabled="isStepEnabled"
      @step-click="handleStepClick"
    />
    <div class="mx-auto grid w-full max-w-3xl grid-cols-1 place-items-center gap-6">
      <!-- Loading State -->
      <div v-if="isInitialLoad" class="grid w-full grid-cols-1 gap-4" aria-label="Loading product">
        <UiSkeleton height="3rem" />
        <UiSkeleton height="12rem" />
        <UiSkeleton height="3rem" />
        <UiSkeleton height="8rem" />
      </div>

      <UiResponse
        v-else-if="!product"
        status="error"
        title="Product not found"
        description="This product may have been deleted, or the link is no longer valid."
        action-label="Go to My Products"
        @action="router.push({ name: 'username-selling-products', params: { username: route.params.username } })"
      />

      <template v-else>
        <UiTypographyP class="w-full rounded-ui border border-brand/30 bg-brand/10 p-3 text-center font-semibold text-content">
          {{ isProductActive ? 'Review your product details.' : 'This is how your product will appear to buyers.' }}
        </UiTypographyP>

        <div class="mx-auto flex w-full max-w-3xl flex-col gap-6">
          <!-- Product Image Carousel -->
          <div v-if="product.images && product.images.length" class="w-full">
            <Splide :options="carouselOptions" aria-label="Product images carousel">
              <SplideSlide v-for="(img, idx) in product.images" :key="img.id || idx">
                <img :src="img.path" :alt="`Product image ${idx + 1}`" class="aspect-[2/1] w-full rounded-ui border border-ui-border object-cover" />
              </SplideSlide>
              <template #arrows="{ splide }">
                <div class="splide__arrows">
                  <button class="splide__arrow splide__arrow--prev" type="button" @click="splide.go('<')">
                    <UiIcon name="chevron-left" size="sm" />
                  </button>
                  <button class="splide__arrow splide__arrow--next" type="button" @click="splide.go('>')">
                    <UiIcon name="chevron-right" size="sm" />
                  </button>
                </div>
              </template>
            </Splide>
          </div>

          <!-- Product Info -->
          <div class="flex w-full flex-1 flex-col gap-2">
            <UiTypographyH2 class="mb-1">{{ product.name }}</UiTypographyH2>
            <div class="mb-2 flex flex-wrap items-center gap-3">
              <UiTypographyH3 class="text-brand">₦{{ product.price?.toLocaleString() }}</UiTypographyH3>
              <UiBadge :severity="productStatusSeverity(product.status)" size="normal">
                {{ productStatusLabel(product.status) }}
              </UiBadge>
            </div>
            <div class="mb-2 flex flex-wrap items-center gap-1.5 text-sm text-content-muted">
              <span v-if="product.category?.name">{{ product.category.name }}</span>
              <span v-if="product.subcategory?.name" aria-hidden="true">›</span>
              <span v-if="product.subcategory?.name">{{ product.subcategory.name }}</span>
              <template v-for="location in product.locations || []" :key="location.id">
                <span aria-hidden="true">›</span>
                <span>{{ location.name }}</span>
              </template>
            </div>
            <div v-if="product.description" class="mb-2">
              <UiTypographyP class="line-clamp-3">{{ product.description }}</UiTypographyP>
            </div>
          </div>

          <!-- Specifications -->
          <div v-if="product.attributes && product.attributes.length" class="w-full">
            <UiTypographyH3 class="mb-2">Specifications</UiTypographyH3>
            <table class="w-full table-fixed border-collapse overflow-hidden rounded-ui border border-ui-border">
              <tr v-for="attr in product.attributes" :key="attr.id">
                <td class="border border-ui-border bg-surface-muted px-5 py-3 font-medium">{{ attr.name }}</td>
                <td class="border border-ui-border px-5 py-3">{{ attr.value?.custom_value ?? attr.value?.name ?? attr.value }}</td>
              </tr>
            </table>
          </div>
        </div>

        <UiTypographyP class="w-full rounded-ui border border-ui-border bg-surface-muted p-3 text-center text-content-muted">
          {{ isProductActive ? 'Your product is currently active. You can edit it and save changes.' : 'Please review your product details before publishing. You can go back to edit any section.' }}
        </UiTypographyP>

        <div class="grid w-full grid-cols-2 gap-4 pt-2">
          <UiButton variant="secondary" type="button" class="w-full" @click="goBack">
            <UiIcon name="arrow-left" size="sm" />
            Go Back
          </UiButton>
          <UiButton
            variant="primary"
            class="w-full"
            :loading="isLoading"
            loading-text="Publishing..."
            :disabled="!product || isProductActive"
            @click="handlePublish"
          >
            {{ buttonText }}
          </UiButton>
        </div>
      </template>
    </div>
  </LayoutsDashboard>
</template>
<script setup>
import { useRoute, useRouter } from 'vue-router'
import { useProductsApi } from '~/composables/useProductsApi'
import {
  fetchProductAttributeSchema,
  getProductAttributeValues,
  hasRequiredAttributeValues
} from '~/composables/useProductAttributeSchema'
import { useAppToast } from '~/utils/toastify'
import { ref, onMounted, computed } from 'vue'
import UiTypographyH3 from '~/components/Ui/Typography/H3.vue'
import UiTypographyP from '~/components/Ui/Typography/P.vue'
import UiTypographyH2 from '~/components/Ui/Typography/H2.vue'
import UiButton from '~/components/Ui/Button.vue'
import UiIcon from '~/components/Ui/Icon.vue'
import UiBadge from '~/components/Ui/Badge/Index.vue'
import UiStepper from '~/components/Ui/Stepper.vue'
import { productStatusLabel, productStatusSeverity } from '~/utils/productStatus'
import { Splide, SplideSlide } from '@splidejs/vue-splide'
import '@splidejs/vue-splide/css'

const route = useRoute()
const router = useRouter()
const { getProductBySlug, publishProduct } = useProductsApi()
const toast = useAppToast()

const productSlug = route.params.slug
const isLoading = ref(false)
const isInitialLoad = ref(true)
const product = ref(null)
const attributeSchema = ref(null)

const isProductActive = computed(() => product.value?.status === 'active')

const buttonText = computed(() => {
  if (!product.value) return 'Publish Product'
  return isProductActive.value ? 'Product Already Published' : 'Publish Product'
})

onMounted(async () => {
  try {
    const response = await getProductBySlug(productSlug)
    product.value = response?.data?.product || response?.data || null
    const subcategoryId = Number(product.value?.subcategory?.id || product.value?.subcategory_id)
    if (subcategoryId) {
      try {
        attributeSchema.value = await fetchProductAttributeSchema(subcategoryId)
      } catch (schemaError) {
        console.error('Error loading product attribute requirements:', schemaError)
        toast.error('Unable to verify required product specifications.')
      }
    } else if (product.value) {
      attributeSchema.value = []
    }
  } catch (error) {
    console.error('Error loading product:', error)
    product.value = null
  } finally {
    isInitialLoad.value = false
  }
})

const stepperSteps = [
  { label: 'Details', route: () => `/${route.params.username}/selling/products/${productSlug}/edit` },
  { label: 'Specifications', route: () => `/${route.params.username}/selling/products/${productSlug}/specifications` },
  { label: 'Images', route: () => `/${route.params.username}/selling/products/${productSlug}/images` },
  { label: 'Publish', route: () => `/${route.params.username}/selling/products/${productSlug}/publish` }
]

function isStepComplete(idx) {
  if (!product.value) return false;
  switch (idx) {
    case 0:
      // Location tags are optional.
      return !!(product.value.name && product.value.description && product.value.price && product.value.category?.id && product.value.subcategory?.id);
    case 1:
      return attributeSchema.value !== null &&
        hasRequiredAttributeValues(
          attributeSchema.value,
          getProductAttributeValues(product.value.attributes)
        );
    case 2:
      // Images: images array
      return Array.isArray(product.value.images) ? product.value.images.length > 0 : false;
    case 3:
      // Publish: mark as complete if product is already active/published, or if all previous steps are complete
      return product.value.status === 'active' || (isStepComplete(0) && isStepComplete(1) && isStepComplete(2));
    default:
      return false;
  }
}

function isStepEnabled(idx) {
  // If product is active, allow all steps
  if (product.value?.status === 'active') return true;
  // Allow navigation to a step only if all previous steps are complete
  for (let i = 0; i < idx; i++) {
    if (!isStepComplete(i)) return false;
  }
  return true;
}

function handleStepClick(idx) {
  if (isStepEnabled(idx)) {
    const routeFn = stepperSteps[idx].route
    if (routeFn) router.push(routeFn())
  }
}

const handlePublish = async () => {
  isLoading.value = true
  // Use cached product data from onMounted (no need to fetch again)
  if (!product.value) {
    isLoading.value = false
    return
  }
  // Only publish when the user clicks the button
  // publishProduct resolves to a boolean, not an API envelope.
  const success = await publishProduct(product.value.id)
  isLoading.value = false
  if (success) {
    router.push({ path: `/${route.params.username}/selling/products` })
  } else {
    toast.error('Failed to publish product.')
  }
}

// Go Back handler
function goBack() {
  router.back()
}

const carouselOptions = {
  type: 'loop',
  perPage: 1,
  perMove: 1,
  gap: '1rem',
  lazyLoad: 'nearby',
  arrows: true,
  pagination: true,
  autoplay: false,
  focus: 0,
  rewind: true,
  speed: 400,
  waitForTransition: false,
  easing: 'cubic-bezier(0.25, 1, 0.5, 1)',
  padding: { right: 0, left: 0 },
  breakpoints: {
    640: {
      perPage: 1,
      fixedWidth: '100%',
      focus: 'center',
      padding: { right: 0, left: 0 },
    },
    1024: {
      perPage: 1,
      fixedWidth: false,
      focus: 0,
      padding: { right: 0, left: 0 },
    },
  },
}
</script>
