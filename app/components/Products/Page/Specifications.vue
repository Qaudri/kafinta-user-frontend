<template>
  <section class="rounded-ui border border-ui-border bg-surface p-5 sm:p-6">
    <template v-if="isLoading">
      <UiSkeleton height="3rem" class="mb-3 w-1/2" />
      <table class="mt-3 w-full table-fixed overflow-hidden rounded-ui border border-ui-border">
        <tbody>
          <tr v-for="i in 6" :key="i">
          <td class="border-b border-ui-border bg-surface-muted px-4 py-3 font-medium">
            <UiSkeleton height="1.5rem" />
          </td>
          <td class="border-b border-ui-border px-4 py-3">
            <UiSkeleton height="1.5rem"/>
          </td>
          </tr>
        </tbody>
      </table>
    </template>
    <template v-else>
      <h2 class="text-lg font-semibold text-content">Product specifications</h2>
      <table class="mt-3 w-full table-fixed overflow-hidden rounded-ui border border-ui-border">
        <tbody>
          <tr v-for="attr in attributes" :key="attr.id" class="last:[&>td]:border-b-0">
            <th scope="row" class="w-1/2 border-b border-ui-border bg-surface-muted px-4 py-3 text-left text-sm font-medium text-content">{{ attr.name }}</th>
            <td class="border-b border-ui-border px-4 py-3 text-sm text-content-muted">{{ attr.value?.custom_value ?? attr.value?.name ?? 'N/A' }}</td>
          </tr>
        </tbody>
      </table>
      <p v-if="!attributes?.length" class="mt-3 text-sm text-content-muted">No specifications have been added for this product.</p>
    </template>
  </section>
</template>
<script setup>
import UiSkeleton from '~/components/Ui/Skeleton/Index.vue';
const props = defineProps({
  product: Object,
  attributes: Array,
  isLoading: Boolean
});
</script>