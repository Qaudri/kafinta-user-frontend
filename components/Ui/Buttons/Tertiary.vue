<template>
  <NuxtLink v-if="url"
    :to="url"
    :class="linkClasses"
    class="py-2 px-5 font-medium text-sm lg:text-base 2xl:text-lg justify-center rounded-md border outline-none"
    :style="isInactive ? '' : 'transition: color 500ms ease-in-out, border-color 500ms ease-in-out;'"
  >
    <span v-if="loading" class="inline-flex items-center gap-2">
      <UiIconsLoading class="w-5" />
      <span>{{ loadingText }}</span>
    </span>
    <slot v-else />
  </NuxtLink>
  <button v-else
    @click="handleClick"
    :class="buttonClasses"
    class="py-2 px-5 font-medium text-sm lg:text-base 2xl:text-lg justify-center rounded-md border outline-none"
    :style="isInactive ? '' : 'transition: color 500ms ease-in-out, border-color 500ms ease-in-out;'"
    :disabled="isInactive"
  >
    <span v-if="loading" class="inline-flex items-center gap-2">
      <UiIconsLoading class="w-5" />
      <span>{{ loadingText }}</span>
    </span>
    <slot v-else />
  </button>
</template>

<script>
export default {
  props: {
    flexdisplay: {
      default: false,
      type: Boolean
    },
    disabled: {
      type: Boolean,
      default: false
    },
    loading: {
      type: Boolean,
      default: false
    },
    loadingText: {
      type: String,
      default: 'Loading...'
    },
    url: {
      type: Object,
      default: null
    }
  },

  methods: {
    handleClick() {
      if (!this.isInactive) {
        this.$emit('clicked')
      }
    }
  },

  computed: {
    baseClasses() {
      return [
        // Layout
        this.flexdisplay ? 'flex w-full text-center gap-3 items-center' : 'w-fit text-left'
      ].filter(Boolean).join(' ')
    },

    isInactive() {
      return this.loading || this.disabled
    },

    buttonClasses() {
      if (this.isInactive) {
        return [
          this.baseClasses,
          // Disabled state - no transitions, no hover effects
          this.loading ? 'text-primary border-accent-200 cursor-wait' : 'text-accent-400 border-accent-200 cursor-not-allowed'
        ].filter(Boolean).join(' ')
      }

      return [
        this.baseClasses,
        // Normal state with hover effects
        'text-secondary border-secondary hover:text-primary hover:border-primary focus:border-primary focus:text-primary active:text-secondary'
      ].filter(Boolean).join(' ')
    },

    linkClasses() {
      if (this.isInactive) {
        return [
          this.baseClasses,
          // Disabled state - no transitions, no hover effects
          this.loading ? 'text-primary border-accent-200 cursor-wait pointer-events-none' : 'text-accent-400 border-accent-200 cursor-not-allowed pointer-events-none'
        ].filter(Boolean).join(' ')
      }

      return [
        this.baseClasses,
        // Normal state with hover effects
        'text-secondary border-secondary hover:text-primary hover:border-primary focus:border-primary focus:text-primary active:text-secondary'
      ].filter(Boolean).join(' ')
    }
  }
}
</script>