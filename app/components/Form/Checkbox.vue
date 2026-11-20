<script setup lang="ts">
import { computed, ref } from 'vue'

const props = withDefaults(defineProps<{
  modelValue?: boolean | any[]
  value?: string | number | boolean | null
  label?: string
  name?: string
  disabled?: boolean
  error?: boolean | string
  binary?: boolean
  checked?: boolean
}>(), {
  modelValue: false,
  value: null,
  label: '',
  name: '',
  disabled: false,
  error: false,
  binary: false,
  checked: false
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean | any[]): void
  (e: 'change', event: Event): void
}>()

const inputRef = ref<HTMLInputElement | null>(null)
const generatedId = useId()
const inputId = `checkbox-${generatedId}`

const isChecked = computed(() => {
  if (Array.isArray(props.modelValue)) {
    return props.modelValue.includes(props.value)
  }
  if (typeof props.modelValue === 'boolean') {
    return props.modelValue
  }
  return props.checked
})

const hasError = computed(() => !!props.error)

const boxClasses = computed(() => {
  if (props.disabled) {
    return 'border-ui-border bg-surface-muted text-content-muted cursor-not-allowed opacity-60'
  }

  if (isChecked.value) {
    return 'border-brand bg-brand text-brand-foreground'
  }

  return [
    'border-ui-border bg-surface text-transparent hover:border-ui-border-strong',
    hasError.value ? 'border-status-danger' : ''
  ].filter(Boolean).join(' ')
})

function toggle() {
  if (props.disabled) return

  if (Array.isArray(props.modelValue)) {
    const arr = [...props.modelValue]
    const idx = arr.indexOf(props.value)
    if (idx >= 0) {
      arr.splice(idx, 1)
    } else if (props.value !== null) {
      arr.push(props.value)
    }
    emit('update:modelValue', arr)
  } else {
    emit('update:modelValue', !isChecked.value)
  }
}

function handleChange(event: Event) {
  emit('change', event)
}

function focus() {
  inputRef.value?.focus()
}

defineExpose({
  focus,
  input: inputRef
})
</script>

<template>
  <div>
    <!-- Hidden native input for form accessibility -->
    <input
      :id="inputId"
      ref="inputRef"
      type="checkbox"
      :checked="isChecked"
      :disabled="disabled"
      :name="name"
      :value="value !== null ? String(value) : undefined"
      @change="handleChange"
      class="sr-only"
    />

    <!-- Accessible interactive checkbox wrapper -->
    <div
      role="checkbox"
      :tabindex="disabled ? -1 : 0"
      :aria-checked="isChecked"
      :aria-disabled="disabled"
      @click="toggle"
      @keydown.space.prevent="toggle"
      @keydown.enter.prevent="toggle"
      class="inline-flex items-center gap-2.5 cursor-pointer select-none outline-none group"
      :class="{ 'cursor-not-allowed opacity-60': disabled }"
    >
      <!-- Custom Box -->
      <div
        :class="boxClasses"
        class="w-4 h-4 rounded-ui-sm flex items-center justify-center border transition-colors duration-fast flex-shrink-0 group-focus-visible:ring-2 group-focus-visible:ring-brand group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-surface"
      >
        <UiIcon v-if="isChecked" name="check" size="xs" :stroke-width="3" />
      </div>

      <!-- Label -->
      <label
        v-if="label || $slots.default"
        :for="inputId"
        class="text-sm text-content cursor-pointer select-none"
        :class="{ 'cursor-not-allowed text-content-muted': disabled }"
      >
        <slot>{{ label }}</slot>
      </label>
    </div>

    <!-- Error message -->
    <p v-if="typeof error === 'string' && error" class="text-xs text-status-danger mt-1">
      {{ error }}
    </p>
  </div>
</template>
