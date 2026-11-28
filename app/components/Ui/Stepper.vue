<template>
  <div class="flex flex-col items-center gap-3 py-4">
    <!-- Progress Text -->
    <div class="text-sm font-medium text-content-muted">
      Step {{ currentStep + 1 }} of {{ steps.length }}
    </div>

    <!-- Stepper Navigation -->
    <nav class="flex select-none flex-wrap items-center justify-center gap-2" aria-label="Product progress">
      <template v-for="(step, idx) in steps" :key="step.label">
        <button
          class="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          :class="{
            'bg-brand text-brand-foreground': idx === currentStep,
            'bg-surface-muted text-content hover:bg-surface-subtle': isEnabled(idx) && idx !== currentStep,
            'bg-surface-muted text-content-muted opacity-60 cursor-not-allowed': !isEnabled(idx)
          }"
          :disabled="!isEnabled(idx)"
          :aria-current="idx === currentStep ? 'step' : undefined"
          @click="$emit('step-click', idx)"
          type="button"
        >
          <span class="flex items-center">
            <span
              v-if="idx < currentStep"
              class="mr-2 flex h-5 w-5 items-center justify-center rounded-full bg-status-success-solid text-white"
            >
              <UiIcon name="check" size="xs" :stroke-width="3" />
            </span>
            <span
              v-else
              class="mr-2 flex h-5 w-5 items-center justify-center rounded-full border border-ui-border text-xs"
              :class="idx === currentStep ? 'border-brand-foreground/40' : ''"
            >
              {{ idx + 1 }}
            </span>
            {{ step.label }}
          </span>
        </button>
        <span v-if="idx < steps.length - 1" class="mx-1 h-0.5 w-6 bg-ui-border" aria-hidden="true"></span>
      </template>
    </nav>
  </div>
</template>
<script setup>
const rawProps = defineProps({
  steps: {
    type: Array,
    required: true
  },
  currentStep: {
    type: Number,
    required: true
  },
  isEnabled: {
    type: Function,
    default: undefined
  }
})

const isEnabled = rawProps.isEnabled || ((idx) => idx <= rawProps.currentStep)

defineEmits(['step-click'])
</script>
