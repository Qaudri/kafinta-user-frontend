<template>
  <NuxtLink :to="url" v-if="url"
    :class="linkClasses"
    class="min-h-11 py-3 px-5 font-medium text-sm 2xl:text-base justify-center rounded-ui outline-none focus-visible:ring-2 focus-visible:ring-brand"
    :style="(loading || disabled) ? '' : 'transition: background-color 500ms ease-in-out, opacity 500ms ease-in-out;'"
    :disabled="loading || disabled"
  >
    <slot />
  </NuxtLink>
  <button v-else
    @click="handleClick"
    :class="buttonClasses"
    class="min-h-11 py-3 px-5 font-medium text-sm 2xl:text-base justify-center rounded-ui outline-none focus-visible:ring-2 focus-visible:ring-brand"
    :style="(loading || disabled) ? '' : 'transition: background-color 500ms ease-in-out, opacity 500ms ease-in-out;'"
    :disabled="loading || disabled"
  >
    <div class="flex items-center justify-center">
      <div v-if="loading"  class="flex items-center">
        <div class=" mr-2">
          <UiIconsLoading class="w-7"></UiIconsLoading>
        </div>
        {{ loadingText }}
      </div>
      <div v-if="!loading">
        <slot />
      </div>
    </div>
  </button>
</template>

<script>
export default {
  props: {
    variant: {
      default: 'primary',
      type: String,
      validator: (value) => ['primary', 'secondary', 'danger', 'ghost'].includes(value)
    },
    flexdisplay: {
      default: false,
      type: Boolean
    },
    standout: {
      default: false,
      type: Boolean
    },
    loading: Boolean,
    color: String,
    disabled: Boolean,
    loadingText: {
      default: "Loading",
      type: String
    },
    url: {
      type: Object,
      default: null
    }
  },

  methods: {
    handleClick() {
      if (!(this.loading || this.disabled)) {
        this.$emit('clicked')
      }
    }
  },

  computed: {
    baseClasses() {
      return [
        // Layout
        this.flexdisplay ? 'flex w-full items-center gap-3' : 'block w-fit'
      ].filter(Boolean).join(' ')
    },

    buttonClasses() {
      if (this.loading || this.disabled) {
        return [
          this.baseClasses,
          // Disabled/loading state - no transitions, no hover effects
          this.loading ? 'bg-brand cursor-wait' : 'bg-surface-muted text-content-muted cursor-not-allowed'
        ].filter(Boolean).join(' ')
      }

      const variants = {
        primary: this.standout ? 'bg-brand text-brand-foreground hover:brightness-95 focus:brightness-95' : 'bg-secondary text-white hover:bg-brand focus:bg-brand',
        secondary: 'bg-transparent text-content border border-ui-border hover:border-brand hover:text-brand',
        danger: 'bg-status-danger text-white hover:brightness-95',
        ghost: 'bg-transparent text-content hover:bg-surface-muted'
      }

      return [
        this.baseClasses,
        variants[this.variant] || variants.primary
      ].filter(Boolean).join(' ')
    },

    linkClasses() {
      if (this.loading || this.disabled) {
        return [
          this.baseClasses,
          // Disabled/loading state - no transitions, no hover effects
          this.loading ? 'bg-brand cursor-wait' : 'bg-surface-muted text-content-muted cursor-not-allowed pointer-events-none'
        ].filter(Boolean).join(' ')
      }

      return [
        this.baseClasses,
        (this.variant ? ({
          primary: this.standout ? 'bg-brand text-brand-foreground hover:brightness-95 focus:brightness-95' : 'bg-secondary text-white hover:bg-brand focus:bg-brand',
          secondary: 'bg-transparent text-content border border-ui-border hover:border-brand hover:text-brand',
          danger: 'bg-status-danger text-white hover:brightness-95',
          ghost: 'bg-transparent text-content hover:bg-surface-muted'
        })[this.variant] : '') || 'bg-secondary text-white hover:bg-brand focus:bg-brand'
      ].filter(Boolean).join(' ')
    }
  }
}
</script>

<style>
</style>