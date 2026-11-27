<template>
  <div>
    <label v-if="label" :for="inputId" class="mb-2 block text-sm font-medium text-content">{{ label }}</label>
    <div class="flex items-center gap-2" :class="containerClass">
      <button
        type="button"
        :class="buttonClass"
        @click="decrement"
        :disabled="modelValue <= 1"
        aria-label="Decrease quantity"
      >
        <UiIcon name="minus" :size="iconSize" />
      </button>
      <input
        :id="inputId"
        type="number"
        :value="modelValue"
        @input="onInput"
        min="1"
        :class="inputClass"
        class="rounded-ui border border-ui-border bg-surface text-center text-content focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        aria-label="Quantity"
      />
      <button
        type="button"
        :class="buttonClass"
        @click="increment"
        aria-label="Increase quantity"
      >
        <UiIcon name="plus" :size="iconSize" />
      </button>
    </div>
  </div>
</template>
<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: {
    type: Number,
    default: 1
  },
  label: {
    type: String,
    default: ''
  },
  size: {
    type: String,
    default: 'md',
    validator: (value) => ['sm', 'md', 'lg'].includes(value)
  }
});
const emit = defineEmits(['update:modelValue']);
const inputId = `quantity-${useId()}`

const sizeConfig = {
  sm: {
    container: 'gap-1',
    button: 'h-8 w-8',
    iconSize: 'xs',
    input: 'w-10 py-1 text-xs'
  },
  md: {
    container: 'gap-2',
    button: 'h-10 w-10',
    iconSize: 'sm',
    input: 'w-12 py-2 text-base'
  },
  lg: {
    container: 'gap-3',
    button: 'h-12 w-12',
    iconSize: 'md',
    input: 'w-16 py-3 text-lg'
  }
}

const containerClass = computed(() => sizeConfig[props.size].container)
const buttonClass = computed(() => [
  'inline-flex items-center justify-center rounded-ui-sm border border-ui-border bg-surface-muted text-content transition-colors duration-ui hover:border-brand hover:bg-brand hover:text-brand-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-45',
  sizeConfig[props.size].button
])
const iconSize = computed(() => sizeConfig[props.size].iconSize)
const inputClass = computed(() => sizeConfig[props.size].input)

function decrement() {
  if (props.modelValue > 1) {
    emit('update:modelValue', props.modelValue - 1);
  }
}
function increment() {
  emit('update:modelValue', props.modelValue + 1);
}
function onInput(e) {
  let val = parseInt(e.target.value, 10);
  if (isNaN(val) || val < 1) val = 1;
  emit('update:modelValue', val);
}
</script>
<style scoped>
/* Remove number input spinners for all browsers */
input[type="number"].no-spinner::-webkit-inner-spin-button,
input[type="number"].no-spinner::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
input[type="number"].no-spinner {
  appearance: textfield;
  -moz-appearance: textfield;
}
</style> 