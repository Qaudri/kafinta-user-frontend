<script setup lang="ts">
import { computed, ref } from 'vue'

const props = withDefaults(defineProps<{
  label: string
  modelValue?: string | number
  inputValue?: string | number
  type?: string
  step?: string | number
  error?: boolean | string
  disabled?: boolean
  autocomplete?: string
  centerText?: boolean
  fluid?: boolean
  extraClass?: string
  icon?: string
}>(), {
  modelValue: undefined,
  inputValue: undefined,
  type: 'text',
  step: undefined,
  error: false,
  disabled: false,
  autocomplete: 'off',
  centerText: false,
  fluid: true,
  extraClass: '',
  icon: undefined
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'update:inputValue', value: string): void
  (e: 'focus', event: FocusEvent): void
  (e: 'blur', event: FocusEvent): void
}>()

const inputRef = ref<HTMLInputElement | null>(null)
const isFocused = ref(false)
const isPasswordHidden = ref(true)
const generatedId = useId()
const inputId = `input-${generatedId}`
const errorId = `${inputId}-error`

const currentValue = computed(() => {
  if (props.modelValue !== undefined) return String(props.modelValue)
  if (props.inputValue !== undefined) return String(props.inputValue)
  return ''
})

const hasValue = computed(() => currentValue.value.length > 0)
const hasError = computed(() => !!props.error)

const computedType = computed(() => {
  if (props.type === 'password') {
    return isPasswordHidden.value ? 'password' : 'text'
  }
  return props.type || 'text'
})

const inputClasses = computed(() => {
  if (props.disabled) {
    return [
      'border-ui-border bg-surface-muted text-content-muted cursor-not-allowed opacity-60',
      props.centerText ? 'text-center' : '',
      props.extraClass
    ].filter(Boolean).join(' ')
  }

  return [
    'border-ui-border bg-surface text-content placeholder-transparent',
    'hover:border-ui-border-strong',
    'focus:border-brand focus-visible:ring-2 focus-visible:ring-brand/20',
    hasError.value ? 'border-status-danger focus:border-status-danger focus-visible:ring-status-danger/20' : '',
    props.centerText ? 'text-center' : '',
    props.extraClass
  ].filter(Boolean).join(' ')
})

const labelClasses = computed(() => {
  const isFloating = isFocused.value || hasValue.value

  return [
    'text-sm transition-all duration-ui select-none pointer-events-none absolute',
    props.icon ? 'left-11' : 'left-4',
    isFloating ? '-top-2 text-xs bg-surface px-1' : 'top-3',
    hasError.value ? 'text-status-danger' : (isFocused.value ? 'text-brand' : 'text-content-muted'),
    props.disabled ? 'opacity-60' : ''
  ].filter(Boolean).join(' ')
})

function handleInput(event: Event) {
  if (props.disabled) return
  const val = (event.target as HTMLInputElement).value
  emit('update:modelValue', val)
  emit('update:inputValue', val)
}

function handleFocus(event: FocusEvent) {
  if (props.disabled) return
  isFocused.value = true
  emit('focus', event)
}

function handleBlur(event: FocusEvent) {
  if (props.disabled) return
  isFocused.value = false
  emit('blur', event)
}

function toggleReveal() {
  isPasswordHidden.value = !isPasswordHidden.value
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
  <div class="relative w-full">
    <div class="relative flex items-center">
      <UiIcon
        v-if="icon"
        :name="icon"
        size="sm"
        class="pointer-events-none absolute left-3.5 text-content-muted"
      />
      <input
        ref="inputRef"
        :id="inputId"
        :type="computedType"
        :step="step"
        :value="currentValue"
        :disabled="disabled"
        :autocomplete="autocomplete"
        :aria-invalid="hasError || undefined"
        :aria-describedby="typeof error === 'string' && error ? errorId : undefined"
        @input="handleInput"
        @focus="handleFocus"
        @blur="handleBlur"
        :class="[inputClasses, { 'pr-12': type === 'password', 'pl-11': !!icon }]"
        class="w-full min-h-11 py-2.5 px-4 border text-sm outline-none rounded-ui transition-[border-color,color,box-shadow] duration-ui peer"
        :placeholder="label"
      />

      <!-- Password Reveal Toggle -->
      <button
        v-if="type === 'password'"
        type="button"
        :disabled="disabled"
        class="absolute right-2 inline-flex h-9 w-9 items-center justify-center rounded-ui text-content-muted transition-colors duration-fast hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        @click="toggleReveal"
        :aria-label="isPasswordHidden ? 'Show password' : 'Hide password'"
      >
        <UiIcon :name="isPasswordHidden ? 'eye' : 'eye-off'" size="sm" />
      </button>
    </div>

    <!-- Floating Label -->
    <label :for="inputId" :class="labelClasses">
      {{ label }}
    </label>

    <!-- Error message -->
    <p v-if="typeof error === 'string' && error" :id="errorId" class="mt-1 text-xs text-status-danger">
      {{ error }}
    </p>
  </div>
</template>
