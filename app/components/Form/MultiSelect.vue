<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

interface MultiSelectOption {
  label: string
  value: string | number
}

const props = withDefaults(defineProps<{
  modelValue?: (string | number)[]
  options?: MultiSelectOption[]
  label?: string
  placeholder?: string
  error?: boolean | string
  disabled?: boolean
  hint?: string
  emptyText?: string
  icon?: string
}>(), {
  modelValue: () => [],
  options: () => [],
  label: '',
  placeholder: 'Select options',
  error: false,
  disabled: false,
  hint: '',
  emptyText: 'No options available',
  icon: undefined
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: (string | number)[]): void
}>()

const rootRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLElement | null>(null)
const isOpen = ref(false)
const isFocused = ref(false)
const highlightedIndex = ref(-1)
const generatedId = useId()
const selectId = `multiselect-${generatedId}`
const panelId = `${selectId}-panel`

const hasError = computed(() => !!props.error)
const selectedValues = computed(() => (Array.isArray(props.modelValue) ? props.modelValue : []))

function isSelected(value: string | number) {
  return selectedValues.value.some(item => String(item) === String(value))
}

const selectedOptions = computed(() =>
  props.options.filter(option => isSelected(option.value))
)

const triggerClasses = computed(() => {
  if (props.disabled) {
    return 'border-ui-border bg-surface-muted text-content-muted cursor-not-allowed opacity-60'
  }
  return [
    'border-ui-border bg-surface text-content cursor-pointer',
    'hover:border-ui-border-strong',
    isOpen.value || isFocused.value ? 'border-brand' : '',
    hasError.value ? 'border-status-danger' : ''
  ].filter(Boolean).join(' ')
})

const optionId = (index: number) => `${selectId}-option-${index}`

function togglePanel() {
  if (props.disabled) return
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    const index = props.options.findIndex(option => isSelected(option.value))
    highlightedIndex.value = index >= 0 ? index : 0
  } else {
    highlightedIndex.value = -1
  }
}

function closePanel() {
  isOpen.value = false
  highlightedIndex.value = -1
}

function toggleOption(option: MultiSelectOption) {
  const next = isSelected(option.value)
    ? selectedValues.value.filter(item => String(item) !== String(option.value))
    : [...selectedValues.value, option.value]
  emit('update:modelValue', next)
}

function removeValue(value: string | number) {
  emit('update:modelValue', selectedValues.value.filter(item => String(item) !== String(value)))
}

function clearSelection() {
  emit('update:modelValue', [])
  closePanel()
}

function moveHighlight(step: number) {
  if (!props.options.length) return
  if (!isOpen.value) {
    togglePanel()
    return
  }
  highlightedIndex.value = Math.min(
    Math.max(highlightedIndex.value + step, 0),
    props.options.length - 1
  )
}

function handleKeydown(event: KeyboardEvent) {
  if (props.disabled) return

  switch (event.key) {
    case 'Enter':
    case ' ':
      event.preventDefault()
      if (isOpen.value && highlightedIndex.value >= 0) {
        const option = props.options[highlightedIndex.value]
        if (option) toggleOption(option)
      } else {
        togglePanel()
      }
      break
    case 'ArrowDown':
      event.preventDefault()
      moveHighlight(1)
      break
    case 'ArrowUp':
      event.preventDefault()
      moveHighlight(-1)
      break
    case 'Escape':
      event.preventDefault()
      closePanel()
      break
    case 'Backspace':
      if (!isOpen.value && selectedValues.value.length) {
        event.preventDefault()
        removeValue(selectedValues.value[selectedValues.value.length - 1])
      }
      break
  }
}

function handleBlur(event: FocusEvent) {
  const next = event.relatedTarget as Node | null
  if (!rootRef.value?.contains(next)) {
    isFocused.value = false
    closePanel()
  }
}

function onDocumentClick(event: MouseEvent) {
  if (rootRef.value && !rootRef.value.contains(event.target as Node)) {
    closePanel()
  }
}

onMounted(() => document.addEventListener('click', onDocumentClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocumentClick))

function focus() {
  triggerRef.value?.focus()
}

defineExpose({ focus, trigger: triggerRef })
</script>

<template>
  <div ref="rootRef" class="relative w-full" @focusout="handleBlur">
    <label v-if="label" :id="`${selectId}-label`" class="mb-2 block text-sm font-medium text-content">
      {{ label }}
      <span v-if="hint" class="font-normal text-content-muted">({{ hint }})</span>
    </label>

    <div
      ref="triggerRef"
      :id="selectId"
      role="combobox"
      :tabindex="disabled ? -1 : 0"
      :aria-expanded="isOpen"
      :aria-controls="panelId"
      aria-haspopup="listbox"
      :aria-disabled="disabled"
      :aria-invalid="hasError || undefined"
      :aria-labelledby="label ? `${selectId}-label` : undefined"
      :aria-label="label ? undefined : placeholder"
      :aria-activedescendant="isOpen && highlightedIndex >= 0 ? optionId(highlightedIndex) : undefined"
      class="relative flex min-h-11 w-full flex-wrap items-center gap-1.5 rounded-ui border py-2 pl-3 pr-10 text-sm outline-none transition-[border-color,box-shadow] duration-ui focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/20"
      :class="triggerClasses"
      @click="togglePanel"
      @keydown="handleKeydown"
      @focus="isFocused = true"
    >
      <UiIcon v-if="icon && !selectedOptions.length" :name="icon" size="sm" class="text-content-muted" />

      <template v-if="selectedOptions.length">
        <span
          v-for="option in selectedOptions"
          :key="String(option.value)"
          class="inline-flex max-w-full items-center gap-1 rounded-ui-sm border border-ui-border bg-surface-muted py-0.5 pl-2 pr-1 text-xs text-content"
        >
          <span class="truncate">{{ option.label }}</span>
          <button
            type="button"
            class="inline-flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full text-content-muted transition-colors duration-fast hover:text-status-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            :aria-label="`Remove ${option.label}`"
            :disabled="disabled"
            tabindex="-1"
            @click.stop="removeValue(option.value)"
          >
            <UiIcon name="close" size="xs" />
          </button>
        </span>
      </template>
      <span v-else class="min-w-0 flex-1 truncate text-content-muted">{{ placeholder }}</span>

      <span class="pointer-events-none absolute right-3 top-1/2 flex -translate-y-1/2 items-center text-content-muted">
        <UiIcon
          name="chevron-down"
          size="sm"
          class="transition-transform duration-ui"
          :class="{ 'rotate-180': isOpen && !disabled }"
        />
      </span>
    </div>

    <div
      v-if="isOpen"
      :id="panelId"
      role="listbox"
      aria-multiselectable="true"
      :aria-labelledby="label ? `${selectId}-label` : undefined"
      :aria-label="label ? undefined : placeholder"
      class="absolute z-50 mt-1.5 max-h-60 w-full overflow-auto rounded-ui border border-ui-border bg-surface py-1 shadow-ui-elevated"
    >
      <div
        v-for="(option, index) in options"
        :id="optionId(index)"
        :key="String(option.value)"
        role="option"
        :aria-selected="isSelected(option.value)"
        class="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm transition-colors duration-fast"
        :class="[
          isSelected(option.value) ? 'text-content' : 'text-content',
          index === highlightedIndex ? 'bg-surface-muted' : ''
        ]"
        @mousedown.prevent
        @click="toggleOption(option)"
        @mouseenter="highlightedIndex = index"
      >
        <span
          class="flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-ui-sm border transition-colors duration-fast"
          :class="isSelected(option.value) ? 'border-brand bg-brand text-white' : 'border-ui-border bg-surface'"
        >
          <UiIcon v-if="isSelected(option.value)" name="check" size="xs" :stroke-width="3" />
        </span>
        <span class="truncate">{{ option.label }}</span>
      </div>

      <div v-if="options.length === 0" class="px-3 py-2 text-sm text-content-muted">
        {{ emptyText }}
      </div>

      <div v-if="selectedOptions.length" class="mt-1 border-t border-ui-border px-3 pt-1">
        <button
          type="button"
          class="w-full rounded-ui-sm py-1.5 text-left text-xs font-medium text-content-muted transition-colors duration-fast hover:text-content focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          @mousedown.prevent
          @click="clearSelection"
        >
          Clear selection
        </button>
      </div>
    </div>

    <p v-if="typeof error === 'string' && error" class="mt-1 text-xs text-status-danger">
      {{ error }}
    </p>
  </div>
</template>
