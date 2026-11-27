<template>
  <LayoutsDashboard mode="seller">
    <UiStepper
      :steps="stepperSteps"
      :currentStep="1"
      :isEnabled="isStepEnabled"
      @step-click="handleStepClick"
    />
    <div class="grid grid-cols-1 place-items-center gap-6 max-w-3xl mx-auto w-full">
      <UiTypographyH3>Product Specifications</UiTypographyH3>
      <div v-if="isInitialLoad" class="grid grid-cols-1 md:grid-cols-2 gap-6 py-8 w-full">     
        <UiSkeleton height="3rem" v-for="i in 10" :key="i" class="rounded-md" />
      </div>
      <div v-else-if="!product" class="text-center py-12 flex flex-col items-center justify-center">
        <div class="rounded-full p-4 flex items-center justify-center mb-4 bg-red-200 w-20 h-20">
          <UiIconsError class="w-16 h-16 text-red-600" />
        </div>
        <UiTypographyP class="text-red-600 mb-2">Product not found.</UiTypographyP>
        <UiButtonsPrimary :url="{ name: 'username-selling-products', params: { username: route.params.username } }" class="mt-2">
          Go to My Products
        </UiButtonsPrimary>
      </div>
      <form v-else @submit.prevent="handleSubmit" class="flex flex-col gap-6 w-full">
        <!-- Render attribute fields in 2 columns -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
          <div v-for="attr in attributes" :key="attr.id" class="mb-4">
            <FormSelect
              v-if="attr.value_type === 'options' || (!attr.value_type && Array.isArray(attr.values) && attr.values.length)"
              :label="`${attr.name}${attr.is_required ? ' *' : ''}`"
              :options="(attr.values || []).map(v => ({ value: Number(v.id), label: v.name }))"
              :selectedOption="attributeValues[attr.id]"
              @update:selectedOption="val => attributeValues[attr.id] = val"
              :error="typeof errors[attr.id] === 'string' ? errors[attr.id] : !!errors[attr.id]"
            />
            <FormInput
              v-else
              :label="`${attr.name}${attr.is_required ? ' *' : ''}`"
              :placeholder="'Enter ' + attr.name"
              :type="attr.value_type === 'number' ? 'number' : 'text'"
              :step="attr.value_type === 'number' ? 'any' : undefined"
              v-model:inputValue="attributeValues[attr.id]"
              :error="typeof errors[attr.id] === 'string' ? errors[attr.id] : !!errors[attr.id]"
            />
            <p v-if="attr.help_text" class="mt-1 text-xs text-content-muted">{{ attr.help_text }}</p>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4 pt-6 w-full">
          <UiButtonsTertiary @click="goBack" type="button" class="flex items-center gap-2 px-4 py-2 w-full justify-center">
            <UiIconsArrow class="w-4 h-4 -ml-1" />
            Go Back
          </UiButtonsTertiary>
          <FormButton :loading="isLoading" loading-text="Saving..." class="px-8 w-1/2 justify-center">Save & Continue</FormButton>
        </div>
      </form>
    </div>
  </LayoutsDashboard>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProductsApi } from '~/composables/useProductsApi'
import { useAppToast } from '~/utils/toastify'
import { useCustomFetch } from '@/composables/useCustomFetch'
import UiIconsArrow from '~/components/Ui/Icons/Arrow.vue'
import FormButton from '~/components/Form/Button.vue'
import UiStepper from '~/components/Ui/Stepper.vue'
import UiButtonsTertiary from '~/components/Ui/Buttons/Tertiary.vue'

const route = useRoute()
const router = useRouter()
const { getProductBySlug, setAttributes } = useProductsApi()
const toast = useAppToast()

const productSlug = route.params.slug
const product = ref(null)
const attributes = ref([])
const attributeValues = ref({})
const originalAttributeValues = ref({})
const error = ref('')
const isLoading = ref(false)
const isInitialLoad = ref(true)
const errors = ref({})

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
      return !!(product.value.name && product.value.description && product.value.price && product.value.category?.id && product.value.subcategory?.id);
    case 1:
      return Array.isArray(product.value.attributes) ? product.value.attributes.length > 0 : false;
    case 2:
      return Array.isArray(product.value.images) ? product.value.images.length > 0 : false;    
    case 3:
      return isStepComplete(0) && isStepComplete(1) && isStepComplete(2);
    default:
      return false;
  }
}

function isStepEnabled(idx) {
  if (product.value?.status === 'active') return true;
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

const fetchProductAttributes = async (productId) => {
  try {
    const response = await useCustomFetch(`/api/products/${productId}/attributes`)
    return response?.data || []
  } catch (error) {
    console.error('Failed to fetch product attributes:', error)
    return []
  }
}

const fetchAttributes = async () => {
  try {
    isInitialLoad.value = true
    isLoading.value = true
    const response = await getProductBySlug(productSlug)
    product.value = response?.data || null

    if (!product.value) {
      error.value = 'Product not found.'
      attributes.value = []
      isLoading.value = false
      isInitialLoad.value = false
      return
    }

    // Fetch subcategory attributes
    let subcatAttributes = []
    const subcategoryId = product.value.subcategory?.id || product.value.subcategory_id

    if (subcategoryId) {
      try {
        const attributeResponse = await useCustomFetch(`/api/attributes/subcategory/${subcategoryId}`)
        subcatAttributes = attributeResponse?.data?.attributes || attributeResponse?.data || []
      } catch (fetchError) {
        console.error('Error fetching subcategory attributes:', fetchError)
      }
    }
    attributes.value = subcatAttributes

    // Pre-fill values from product attributes
    attributeValues.value = {}
    originalAttributeValues.value = {}
    if (product.value && product.value.id) {
      const productAttributes = await fetchProductAttributes(product.value.id)
      if (Array.isArray(productAttributes) && productAttributes.length > 0) {
        for (const attr of productAttributes) {
          const value = attr.value?.custom_value ??
            (attr.value?.id !== undefined && attr.value?.id !== null ? Number(attr.value.id) : '')
          attributeValues.value[attr.id] = value
          originalAttributeValues.value[attr.id] = value
        }
      }
    }

    isLoading.value = false
    isInitialLoad.value = false
  } catch (e) {
    console.error('Error in fetchAttributes:', e)
    error.value = 'Failed to load product attributes.'
    isLoading.value = false
    isInitialLoad.value = false
  }
}

const handleSubmit = async () => {
  error.value = ''
  errors.value = {}
  try {
    isLoading.value = true
    if (!product.value) {
      error.value = 'Product not found.'
      attributes.value = []
      isLoading.value = false
      return
    }
    const attributesPayload = []
    const validationErrors = {}
    for (const attr of attributes.value) {
      const value = attributeValues.value[attr.id]
      const hasValue = value !== undefined && value !== null && value !== ''
      const isRequired = attr.is_required === true || attr.required === true

      if (isRequired && !hasValue) {
        validationErrors[attr.id] = `Please provide a value for ${attr.name}.`
        continue
      }

      if (!hasValue) continue

      const isOptionsAttribute = attr.value_type === 'options' ||
        (!attr.value_type && Array.isArray(attr.values) && attr.values.length > 0)
      if (isOptionsAttribute) {
        attributesPayload.push({
          attribute_id: Number(attr.id),
          value_id: Number(value)
        })
      } else {
        if (attr.value_type === 'number' && !Number.isFinite(Number(value))) {
          validationErrors[attr.id] = `${attr.name} must be a number.`
          continue
        }
        attributesPayload.push({
          attribute_id: Number(attr.id),
          custom_value: String(value)
        })
      }
    }
    if (Object.keys(validationErrors).length > 0) {
      errors.value = validationErrors
      toast.error('Please fill all required specifications.')
      isLoading.value = false
      return
    }
    const unchanged = Object.keys(originalAttributeValues.value).length === Object.keys(attributeValues.value).length &&
      Object.entries(attributeValues.value).every(
        ([key, value]) => originalAttributeValues.value[key] === value
      )
    if (unchanged) {
      if (product.value) {
        router.push({
          path: `/${route.params.username}/selling/products/${productSlug}/images`
        })
      }
      isLoading.value = false
      return
    }
    await setAttributes(product.value.id, attributesPayload)
    toast.success('Specifications saved!')
    if (product.value) {
      router.push({
        path: `/${route.params.username}/selling/products/${productSlug}/images`
      })
    }
    isLoading.value = false
  } catch (e) {
    error.value = 'Failed to save specifications.'
    toast.error('Failed to save specifications.')
    isLoading.value = false
  }
}

function goBack() {
  router.back()
}

onMounted(async () => {
  await fetchAttributes();
  isLoading.value = false;
  isInitialLoad.value = false;
})
</script>
