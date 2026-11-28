<script setup lang="ts">
import { ref } from 'vue'
import type { UiIconName } from '~/components/Ui/Icon.vue'

definePageMeta({
  middleware: ['auth'],
  requiresAuth: true,
  requiresVerification: true,
  requiresSeller: true
})

useHead({
  title: 'Earnings | Kafinta',
  meta: [
    { name: 'description', content: 'Track your earnings and manage withdrawals on Kafinta' }
  ]
})

const overview = ref<Array<{ id: number; title: string; amount: number; icon: UiIconName }>>([
  { id: 1, title: 'Withdrawn Funds', amount: 0, icon: 'circle-check' },
  { id: 2, title: 'Pending Funds', amount: 0, icon: 'clock' },
  { id: 3, title: 'Available Funds', amount: 0, icon: 'wallet' },
  { id: 4, title: 'Total Earnings', amount: 0, icon: 'store' }
])

const transactions = ref<Array<{ id: number; amount: number; clearanceDate: string; productName: string; orderId: number }>>([])

function formatPrice(value: number) {
  return new Intl.NumberFormat('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)
}
</script>

<template>
  <LayoutsDashboard mode="seller" page-title="Earnings Overview">
    <!-- Earnings KPI Grid -->
    <section aria-label="Earnings summary" class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div
        v-for="item in overview"
        :key="item.id"
        class="flex items-center gap-4 rounded-ui border border-ui-border bg-surface p-5"
      >
        <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-ui bg-brand/15 text-brand">
          <UiIcon :name="item.icon" size="md" />
        </div>
        <div class="min-w-0">
          <p class="text-xs font-medium text-content-muted">{{ item.title }}</p>
          <p class="mt-0.5 truncate text-2xl font-semibold text-content">₦{{ formatPrice(item.amount) }}</p>
        </div>
      </div>
    </section>

    <!-- Payout Transactions -->
    <section class="mt-8 rounded-ui border border-ui-border bg-surface">
      <div class="flex items-center justify-between border-b border-ui-border px-6 py-4">
        <div>
          <h2 class="text-base font-semibold text-content">Recent Transactions</h2>
          <p class="text-xs text-content-muted">Cleared and pending order payouts</p>
        </div>
      </div>

      <div v-if="transactions.length" class="divide-y divide-ui-border">
        <div
          v-for="tx in transactions"
          :key="tx.id"
          class="grid grid-cols-2 items-center gap-4 px-6 py-4 text-sm sm:grid-cols-4"
        >
          <span class="font-semibold text-content">₦{{ formatPrice(tx.amount) }}</span>
          <span class="text-content-muted">{{ tx.clearanceDate }}</span>
          <span class="truncate text-content">{{ tx.productName }}</span>
          <div class="flex justify-end">
            <UiButton variant="ghost" size="sm">View Order</UiButton>
          </div>
        </div>
      </div>

      <div v-else class="flex flex-col items-center justify-center px-6 py-14 text-center">
        <div class="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-surface-muted text-content-muted">
          <UiIcon name="wallet" size="md" />
        </div>
        <p class="text-sm font-medium text-content">No payout transactions yet</p>
        <p class="mt-1 text-xs text-content-muted">Completed order earnings will appear here once cleared.</p>
      </div>
    </section>
  </LayoutsDashboard>
</template>
