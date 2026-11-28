<script setup lang="ts">
import { computed } from 'vue'

type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'completed' | 'cancelled' | string

const props = withDefaults(defineProps<{
  image?: string
  title?: string
  orderNumber?: string | number
  quantity?: number
  price?: number | string
  date?: string
  status?: OrderStatus
}>(), {
  image: '',
  title: '',
  orderNumber: '',
  quantity: 1,
  price: 0,
  date: '',
  status: 'pending'
})

defineEmits<{
  (e: 'clicked'): void
}>()

const formattedPrice = computed(() => {
  return new Intl.NumberFormat('en-NG').format(Number(props.price) || 0)
})

const formattedDate = computed(() => {
  if (!props.date) return 'Date unavailable'
  return new Date(props.date).toLocaleDateString()
})

const statusSeverity = computed<'success' | 'danger' | 'warning' | 'info' | 'secondary'>(() => {
  switch (String(props.status).toLowerCase()) {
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
})
</script>

<template>
  <li class="list-none overflow-hidden rounded-ui border border-ui-border bg-surface transition-[border-color,box-shadow] duration-ui hover:border-brand hover:shadow-ui-subtle">
    <div v-if="image" class="aspect-[16/9] w-full overflow-hidden bg-surface-muted">
      <img :src="image" :alt="title || `Order ${orderNumber}`" class="h-full w-full object-cover" />
    </div>
    <div v-else class="flex aspect-[16/9] w-full items-center justify-center bg-surface-muted text-content-muted">
      <UiIcon name="orders" size="lg" />
    </div>

    <div class="flex flex-col gap-4 p-5">
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0">
          <p class="truncate text-sm font-semibold text-content">
            {{ title || (orderNumber ? `Order #${orderNumber}` : 'Order') }}
          </p>
          <p class="mt-0.5 text-xs text-content-muted">{{ formattedDate }}</p>
        </div>
        <UiBadge :severity="statusSeverity" size="normal" class="shrink-0 capitalize">
          {{ status }}
        </UiBadge>
      </div>

      <dl class="grid grid-cols-2 gap-3 border-t border-ui-border pt-3 text-sm">
        <div>
          <dt class="text-xs text-content-muted">Quantity</dt>
          <dd class="mt-0.5 font-medium text-content">{{ quantity }}</dd>
        </div>
        <div>
          <dt class="text-xs text-content-muted">Total</dt>
          <dd class="mt-0.5 font-semibold text-content">₦{{ formattedPrice }}</dd>
        </div>
      </dl>

      <UiButton variant="outline" size="sm" class="w-full" @click="$emit('clicked')">
        View Order
      </UiButton>
    </div>
  </li>
</template>
