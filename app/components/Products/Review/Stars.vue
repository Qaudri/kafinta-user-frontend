<template>
  <div class="flex gap-2 items-center">
    <UiIcon
      v-for="star in 5"
      :key="star"
      name="star"
      size="sm"
      :style="{ opacity: getStarOpacity(star) }"
      class="text-brand [&>svg]:fill-current"
    />
  </div>
</template>
<script>
export default {
  props: {
    review: {
      type: Number,
      default: 5
    }
  },
  methods: {
    getStarOpacity(star) {
      if (this.review % 1 > 0.7) {
        return Math.round(this.review) >= star ? 1 : 0.4;
      } else {
        return Math.floor(this.review) >= star ? 1 : 0.4;
      }
    },
  },
}
</script>