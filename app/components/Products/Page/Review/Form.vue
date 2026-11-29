<template>
  <section class="mt-6 rounded-ui border border-ui-border bg-surface p-5">
    <h3 class="text-base font-semibold text-content">Write a review</h3>
    <p class="mt-1 text-sm text-content-muted">
      You can review this product once an order containing it has been delivered.
    </p>

    <form class="mt-5 space-y-4" @submit.prevent="submit">
      <div v-for="aspect in aspects" :key="aspect.key" class="flex flex-wrap items-center gap-3">
        <span class="w-44 text-sm text-content-muted">{{ aspect.label }}</span>
        <div class="flex items-center gap-1" role="radiogroup" :aria-label="aspect.label">
          <label
            v-for="n in 5"
            :key="n"
            class="cursor-pointer rounded-ui-sm focus-within:ring-2 focus-within:ring-brand focus-within:ring-offset-2 focus-within:ring-offset-surface"
            :aria-label="`${n} out of 5`"
          >
            <input
              v-model.number="ratings[aspect.key]"
              type="radio"
              class="sr-only"
              :name="aspect.key"
              :value="n"
              :disabled="isSubmitting"
            >
            <UiIcon
              name="star"
              size="md"
              :class="n <= ratings[aspect.key] ? 'text-brand' : 'text-content-muted'"
            />
          </label>
        </div>
      </div>

      <div>
        <label for="review-comment" class="mb-2 block text-sm font-medium text-content">
          Comment <span class="font-normal text-content-muted">(optional)</span>
        </label>
        <textarea
          id="review-comment"
          v-model="comment"
          rows="4"
          maxlength="2000"
          :disabled="isSubmitting"
          placeholder="How was the product and the delivery?"
          class="w-full rounded-ui border border-ui-border bg-surface px-4 py-2.5 text-sm text-content outline-none transition-[border-color,box-shadow] duration-ui hover:border-ui-border-strong focus:border-brand focus-visible:ring-2 focus-visible:ring-brand/20"
        />
      </div>

      <p v-if="error" role="alert" class="text-sm text-status-danger">{{ error }}</p>
      <p v-if="submitted" role="status" class="text-sm text-status-success">
        Thank you — your review has been published.
      </p>

      <div class="flex flex-wrap items-center gap-3">
        <UiButton type="submit" :loading="isSubmitting" :disabled="!canSubmit" loading-text="Publishing...">
          Publish review
        </UiButton>
        <span class="text-xs text-content-muted">All four ratings are required.</span>
      </div>
    </form>
  </section>
</template>
<script setup>
import { computed, reactive, ref } from 'vue'

const props = defineProps({
  productId: {
    type: [Number, String],
    required: true
  }
})

const emit = defineEmits(['submitted'])

const aspects = [
  { key: 'value_for_money', label: 'Value for money' },
  { key: 'true_to_description', label: 'True to description' },
  { key: 'product_quality', label: 'Product quality' },
  { key: 'shipping', label: 'Shipping' }
]

const ratings = reactive({
  value_for_money: 0,
  true_to_description: 0,
  product_quality: 0,
  shipping: 0
})
const comment = ref('')
const isSubmitting = ref(false)
const error = ref('')
const submitted = ref(false)
const toast = useAppToast()

const canSubmit = computed(() => aspects.every(aspect => ratings[aspect.key] >= 1))

function resetForm() {
  for (const aspect of aspects) {
    ratings[aspect.key] = 0
  }
  comment.value = ''
}

async function submit() {
  if (!canSubmit.value || isSubmitting.value) return

  isSubmitting.value = true
  error.value = ''
  submitted.value = false

  try {
    await useCustomFetch(`/api/products/${props.productId}/reviews`, {
      method: 'POST',
      body: {
        value_for_money: ratings.value_for_money,
        true_to_description: ratings.true_to_description,
        product_quality: ratings.product_quality,
        shipping: ratings.shipping,
        comment: comment.value.trim() || null
      }
    })

    submitted.value = true
    resetForm()
    toast.success('Review published')
    emit('submitted')
  } catch (err) {
    const data = err?.data || {}
    if (data.errors) {
      const first = Object.values(data.errors)[0]
      error.value = Array.isArray(first) ? String(first[0]) : String(first)
    } else {
      error.value = data.message || err?.message || 'Unable to submit your review.'
    }
  } finally {
    isSubmitting.value = false
  }
}
</script>
