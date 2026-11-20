<script setup lang="ts">
import { computed, ref } from 'vue'

const props = withDefaults(defineProps<{
  label: string
  modelValue?: string
  inputValue?: string
  error?: boolean | string
  disabled?: boolean
  rows?: number
  autocomplete?: string
  centerText?: boolean
  fluid?: boolean
  extraClass?: string
}>(), {
  modelValue: undefined,
  inputValue: undefined,
  error: false,
  disabled: false,
  rows: 4,
  autocomplete: 'off',
  centerText: false,
  fluid: true,
  extraClass: ''
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'update:inputValue', value: string): void
  (e: 'focus', event: FocusEvent): void
  (e: 'blur', event: FocusEvent): void
}>()

const textareaRef = ref<HTMLTextAreaElement | null>(null)
const isFocused = ref(false)
const generatedId = useId()
const textareaId = `textarea-${generatedId}`

const currentValue = computed(() => {
  if (props.modelValue !== undefined) return String(props.modelValue)
  if (props.inputValue !== undefined) return String(props.inputValue)
  return ''
})

const hasValue = computed(() => currentValue.value.length > 0)
const hasError = computed(() => !!props.error)

const textareaClasses = computed(() => {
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
    'text-sm transition-all duration-ui select-none pointer-events-none absolute left-4',
    isFloating ? '-top-2 text-xs bg-surface px-1' : 'top-3',
    hasError.value ? 'text-status-danger' : (isFocused.value ? 'text-brand' : 'text-content-muted'),
    props.disabled ? 'opacity-60' : ''
  ].filter(Boolean).join(' ')
})

function handleInput(event: Event) {
  if (props.disabled) return
  const val = (event.target as HTMLTextAreaElement).value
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

function focus() {
  textareaRef.value?.focus()
}

defineExpose({
  focus,
  textarea: textareaRef
})
</script>

<template>
  <div class="relative w-full">
    <textarea
      ref="textareaRef"
      :id="textareaId"
      :value="currentValue"
      :disabled="disabled"
      :rows="rows"
      :autocomplete="autocomplete"
      @input="handleInput"
      @focus="handleFocus"
      @blur="handleBlur"
      :class="textareaClasses"
      class="w-full py-2.5 px-4 border text-sm outline-none rounded-ui resize-y transition-[border-color,color,box-shadow] duration-ui peer"
      :placeholder="label"
    />

    <!-- Floating label -->
    <label :for="textareaId" :class="labelClasses">
      {{ label }}
    </label>

    <!-- Error message -->
    <p v-if="typeof error === 'string' && error" class="text-xs text-status-danger mt-1">
      {{ error }}
    </p>
  </div>
</template>
