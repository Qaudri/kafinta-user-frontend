<template>
  <div v-if="breakdown.length" class="grid grid-cols-2 gap-5">
    <div v-for="item in breakdown" :key="item.id">
      <ChartPie :value="item.value" :max="5" :decimals="hasDecimal(item.value) ? 1 : 0" />
      <p class="mt-3 text-center text-sm text-content-muted">{{ item.title }}</p>
    </div>
  </div>
</template>
<script setup>
defineProps({
  breakdown: {
    type: Array,
    default: () => []
  }
})

function hasDecimal(value) {
  return Number(value) % 1 !== 0
}
</script>
