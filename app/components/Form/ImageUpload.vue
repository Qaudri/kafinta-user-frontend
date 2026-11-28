<template>
  <div>
    <div
      class="group relative flex h-52 w-full items-center justify-center overflow-hidden rounded-ui border-2 border-dashed transition-colors duration-fast focus-within:ring-2 focus-within:ring-brand focus-within:ring-offset-2 focus-within:ring-offset-surface"
      :class="[
        error ? 'border-status-danger' : 'border-ui-border',
        disabled || loading
          ? 'cursor-not-allowed bg-surface-muted opacity-70'
          : 'cursor-pointer bg-surface-muted hover:border-brand/60 hover:bg-surface-subtle'
      ]"
    >
      <!-- Loading overlay -->
      <div v-if="progress > 0 && progress < 100" class="absolute inset-0 z-30 flex items-center justify-center bg-surface/80">
        <div class="flex flex-col items-center justify-center">
          <svg class="h-10 w-10 -rotate-90" viewBox="0 0 36 36" aria-hidden="true">
            <circle cx="18" cy="18" r="16" fill="none" stroke="rgb(var(--color-border))" stroke-width="4" />
            <circle
              cx="18"
              cy="18"
              r="16"
              fill="none"
              stroke="rgb(var(--color-brand))"
              stroke-width="4"
              :stroke-dasharray="100"
              :stroke-dashoffset="100 - progress"
              stroke-linecap="round"
            />
          </svg>
          <span class="mt-2 font-semibold text-brand">{{ Math.round(progress) }}%</span>
        </div>
      </div>

      <input
        :id="inputId"
        type="file"
        class="sr-only"
        :accept="accept"
        :disabled="disabled || loading"
        @change="onFileChange"
      >

      <label
        :for="inputId"
        class="absolute inset-0 flex h-full w-full flex-col items-center justify-center"
        :class="disabled || loading ? 'cursor-not-allowed' : 'cursor-pointer'"
      >
        <template v-if="previewUrl">
          <img :src="previewUrl" alt="Preview" class="absolute inset-0 z-10 h-full w-full rounded-ui object-cover" />
          <button
            v-if="!disabled && !loading"
            type="button"
            class="absolute right-2 top-2 z-20 flex h-8 w-8 items-center justify-center rounded-ui bg-status-danger-solid text-white shadow-ui-subtle transition-opacity duration-fast hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            aria-label="Remove image"
            @click.stop.prevent="onRemove"
          >
            <UiIcon name="delete" size="sm" />
          </button>
        </template>
        <template v-else>
          <div class="z-0 flex h-full w-full flex-col items-center justify-center">
            <UiIcon name="image" size="xl" class="mb-2 text-content-muted" />
            <UiTypographyP class="text-content-muted">Click to add image</UiTypographyP>
            <p class="mt-1 text-xs text-content-muted">JPEG, PNG, JPG, GIF (max 2MB)</p>
          </div>
        </template>
      </label>
    </div>
    <p v-if="typeof error === 'string' && error" class="mt-2 text-xs text-status-danger">{{ error }}</p>
  </div>
</template>
<script setup>
import UiTypographyP from '~/components/Ui/Typography/P.vue'

defineProps({
  previewUrl: String,
  disabled: Boolean,
  accept: {
    type: String,
    default: 'image/jpeg,image/png,image/jpg,image/gif'
  },
  inputId: {
    type: String,
    default: () => `image-upload-slot-${Math.random().toString(36).substr(2, 9)}`
  },
  error: {
    type: [Boolean, String],
    default: false
  },
  loading: {
    type: Boolean,
    default: false
  },
  progress: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['file-selected', 'remove'])

function onFileChange(event) {
  const file = event.target.files[0]
  if (file) {
    emit('file-selected', file)
  }
}

function onRemove() {
  emit('remove')
}
</script>
