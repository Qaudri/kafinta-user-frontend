<template>
  <div
    :class="compact
      ? 'relative grid grid-cols-[6rem_minmax(0,1fr)] gap-3 pb-4 border-b border-accent-100 last:border-b-0'
      : 'relative grid grid-cols-[7rem_minmax(0,1fr)] sm:grid-cols-[10rem_minmax(0,1fr)_auto] gap-4 pb-5'"
  >
    <!-- Product Image -->
    <div class="w-full aspect-[4/3]">
      <img
        v-if="productImage"
        :src="productImage"
        :alt="item.product.name"
        class="w-full h-full object-cover rounded-lg"
      />
      <div v-else class="w-full h-full bg-accent-100 rounded-lg flex items-center justify-center">
        <UiIconsCamera class="w-8 h-8 text-accent-300" />
      </div>
    </div>

    <!-- Product Details -->
    <div :class="compact ? 'min-w-0 flex flex-col justify-between gap-3 pr-10' : 'min-w-0 flex flex-col justify-between gap-4 pr-12 sm:pr-0'">
      <div>
        <NuxtLink
          :to="`/marketplace/products/${item.product.slug}`"
          :class="compact
            ? 'text-secondary font-medium hover:text-primary transition-colors text-sm line-clamp-2'
            : 'text-secondary font-medium hover:text-primary transition-colors text-base sm:text-lg line-clamp-2'"
        >
          {{ item.product.name }}
        </NuxtLink>
        <div class="text-primary font-semibold mt-2 text-sm sm:text-base">
          ₦{{ formatPrice(item.product.price) }}
        </div>
      </div>

      <!-- Quantity Input -->
      <FormQuantityInput
        v-model="quantity"
        size="sm"
        @update:modelValue="updateQuantity"
      />
    </div>

    <!-- Remove Button -->
    <button
      @click="removeItem"
      :disabled="isUpdating"
      class="absolute right-0 top-0 text-red-500 hover:text-red-700 text-xs font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors self-start justify-self-end sm:static sm:col-start-3 sm:row-start-1"
    >
      Remove
    </button>
  </div>
</template>

<script setup>
import { ref, computed, toRefs, watch } from 'vue'
import UiIconsCamera from '~/components/Ui/Icons/Camera.vue'
import FormQuantityInput from '~/components/Form/QuantityInput.vue'

const props = defineProps({
  item: {
    type: Object,
    required: true
  },
  compact: {
    type: Boolean,
    default: false
  }
})

const { compact } = toRefs(props)

const emit = defineEmits(['update-quantity', 'remove'])

const quantity = ref(props.item.quantity)
const isUpdating = ref(false)

watch(() => props.item.quantity, (newQuantity) => {
  quantity.value = newQuantity
})

const productImage = computed(() => {
  if (props.item.product.images && props.item.product.images.length > 0) {
    const image = props.item.product.images[0]
    return image.path || image.url
  }
  return null
})

function formatPrice(price) {
  return new Intl.NumberFormat('en-NG').format(price)
}

function updateQuantity() {
  if (quantity.value !== props.item.quantity) {
    isUpdating.value = true
    try {
      emit('update-quantity', props.item.id, quantity.value)
    } finally {
      isUpdating.value = false
    }
  }
}

function removeItem() {
  emit('remove', props.item.id)
}
</script>
