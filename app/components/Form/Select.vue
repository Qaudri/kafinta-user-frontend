<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'

interface OptionObject {
  label?: string
  text?: string
  name?: string
  value?: string | number
  [key: string]: any
}

type SelectOption = string | number | OptionObject

const props = withDefaults(defineProps<{
  label: string
  modelValue?: string | number
  selectedOption?: string | number
  options?: SelectOption[]
  disabled?: boolean
  error?: boolean | string
  centerText?: boolean
  fluid?: boolean
  extraClass?: string
  icon?: string
}>(), {
  modelValue: undefined,
  selectedOption: undefined,
  options: () => [],
  disabled: false,
  error: false,
  centerText: false,
  fluid: true,
  extraClass: '',
  icon: undefined
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | number): void
  (e: 'update:selectedOption', value: string | number): void
}>()

const rootRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLElement | null>(null)
const dropdownRef = ref<HTMLElement | null>(null)

const isFocused = ref(false)
const isOpen = ref(false)
const highlightedIndex = ref(-1)
const generatedId = useId()
const selectId = `select-${generatedId}`

const currentValue = computed(() => {
  if (props.modelValue !== undefined) return props.modelValue
  if (props.selectedOption !== undefined) return props.selectedOption
  return undefined
})

function getOptionValue(option: SelectOption): string | number {
  if (typeof option === 'object' && option !== null) {
    return option.value !== undefined ? option.value : ''
  }
  return option
}

function getDisplayText(option: SelectOption): string {
  if (typeof option === 'object' && option !== null) {
    return option.label || option.text || option.name || String(option.value ?? '')
  }
  return String(option ?? '')
}

const selectedOptionObj = computed(() => {
  if (currentValue.value === undefined || currentValue.value === null) return null
  return props.options.find(opt => getOptionValue(opt) === currentValue.value)
})

const selectedDisplayText = computed(() => {
  if (!selectedOptionObj.value) return ''
  return getDisplayText(selectedOptionObj.value)
})

const hasValue = computed(() => {
  return currentValue.value !== undefined && currentValue.value !== null && selectedDisplayText.value !== ''
})

const hasError = computed(() => !!props.error)

const triggerClasses = computed(() => {
  if (props.disabled) {
    return [
      'border-ui-border bg-surface-muted text-content-muted cursor-not-allowed opacity-60',
      props.centerText ? 'text-center' : '',
      props.extraClass
    ].filter(Boolean).join(' ')
  }

  return [
    'border-ui-border bg-surface text-content cursor-pointer',
    'hover:border-ui-border-strong',
    'focus:border-brand focus-visible:ring-2 focus-visible:ring-brand/20',
    isOpen.value ? 'border-brand' : '',
    hasError.value ? 'border-status-danger focus:border-status-danger focus-visible:ring-status-danger/20' : '',
    props.centerText ? 'text-center' : '',
    props.extraClass
  ].filter(Boolean).join(' ')
})

const labelClasses = computed(() => {
  const isFloating = isFocused.value || hasValue.value || isOpen.value

  return [
    'text-sm transition-all duration-ui select-none pointer-events-none absolute',
    props.icon ? 'left-11' : 'left-4',
    isFloating ? '-top-2 text-xs bg-surface px-1' : 'top-3',
    hasError.value ? 'text-status-danger' : ((isFocused.value || isOpen.value) ? 'text-brand' : 'text-content-muted'),
    props.disabled ? 'opacity-60' : ''
  ].filter(Boolean).join(' ')
})

function isSelected(option: SelectOption): boolean {
  return getOptionValue(option) === currentValue.value
}

function findSelectedIndex(): number {
  return props.options.findIndex(opt => isSelected(opt))
}

function toggleDropdown() {
  if (props.disabled) return
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    highlightedIndex.value = findSelectedIndex()
  }
}

function closeDropdown() {
  isOpen.value = false
  highlightedIndex.value = -1
}

function selectOption(option: SelectOption) {
  if (props.disabled) return
  const val = getOptionValue(option)
  emit('update:modelValue', val)
  emit('update:selectedOption', val)
  closeDropdown()
  triggerRef.value?.focus()
}

function handleFocus() {
  if (props.disabled) return
  isFocused.value = true
}

function handleBlur(event: FocusEvent) {
  if (props.disabled) return
  if (!dropdownRef.value?.contains(event.relatedTarget as Node)) {
    isFocused.value = false
    closeDropdown()
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (props.disabled) return

  switch (event.key) {
    case 'Enter':
    case ' ':
      event.preventDefault()
      if (isOpen.value && highlightedIndex.value >= 0 && props.options[highlightedIndex.value]) {
        selectOption(props.options[highlightedIndex.value])
      } else {
        toggleDropdown()
      }
      break
    case 'Escape':
      closeDropdown()
      break
    case 'ArrowDown':
      event.preventDefault()
      if (!isOpen.value) {
        toggleDropdown()
      } else {
        highlightedIndex.value = Math.min(highlightedIndex.value + 1, props.options.length - 1)
      }
      break
    case 'ArrowUp':
      event.preventDefault()
      if (isOpen.value) {
        highlightedIndex.value = Math.max(highlightedIndex.value - 1, 0)
      }
      break
  }
}

function onDocumentClick(event: MouseEvent) {
  if (rootRef.value && !rootRef.value.contains(event.target as Node)) {
    closeDropdown()
  }
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick)
})

onUnmounted(() => {
  document.removeEventListener('click', onDocumentClick)
})

function focus() {
  triggerRef.value?.focus()
}

defineExpose({
  focus,
  trigger: triggerRef
})
</script>

<template>
  <div ref="rootRef" class="relative w-full">
    <!-- Select Trigger -->
    <div
      ref="triggerRef"
      :id="selectId"
      :tabindex="disabled ? -1 : 0"
      @click="toggleDropdown"
      @keydown="handleKeydown"
      @focus="handleFocus"
      @blur="handleBlur"
      :class="triggerClasses"
      class="relative w-full min-h-11 py-2.5 px-4 pr-10 border text-sm outline-none rounded-ui transition-[border-color,color,box-shadow] duration-ui flex items-center"
      :style="icon ? 'padding-left: 2.75rem' : undefined"
      role="combobox"
      :aria-expanded="isOpen"
      :aria-haspopup="true"
      :aria-labelledby="`${selectId}-label`"
      :aria-disabled="disabled"
    >
      <UiIcon
        v-if="icon"
        :name="icon"
        size="sm"
        class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-content-muted"
      />
      <span v-if="hasValue" class="block truncate">{{ selectedDisplayText }}</span>
      <span v-else class="block truncate opacity-0">{{ label }}</span>
    </div>

    <!-- Floating Label -->
    <label :id="`${selectId}-label`" :for="selectId" :class="labelClasses">
      {{ label }}
    </label>

    <!-- Dropdown Chevron Arrow -->
    <div class="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-content-muted flex items-center">
      <UiIcon
        name="chevron-down"
        size="sm"
        class="transition-transform duration-ui"
        :class="{ 'rotate-180': isOpen && !disabled }"
      />
    </div>

    <!-- Dropdown Options Menu -->
    <div
      v-if="isOpen"
      ref="dropdownRef"
      class="absolute z-50 w-full mt-1.5 bg-surface border border-ui-border rounded-ui shadow-ui-elevated max-h-60 overflow-auto py-1"
      role="listbox"
      :aria-labelledby="`${selectId}-label`"
    >
      <div
        v-for="(option, index) in options"
        :key="String(getOptionValue(option))"
        @mousedown.prevent="selectOption(option)"
        @mouseenter="highlightedIndex = index"
        class="px-4 py-2.5 text-sm cursor-pointer transition-colors duration-fast"
        :class="[
          isSelected(option) ? 'bg-brand/10 text-brand font-medium' : 'text-content',
          index === highlightedIndex ? 'bg-surface-muted' : ''
        ]"
        role="option"
        :aria-selected="isSelected(option)"
      >
        {{ getDisplayText(option) }}
      </div>

      <!-- Empty State -->
      <div v-if="options.length === 0" class="px-4 py-3 text-sm text-content-muted">
        No options available
      </div>
    </div>

    <!-- Error message -->
    <p v-if="typeof error === 'string' && error" class="text-xs text-status-danger mt-1">
      {{ error }}
    </p>
  </div>
</template>
