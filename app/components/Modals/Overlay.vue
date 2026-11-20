<script setup lang="ts">
withDefaults(defineProps<{
  open?: boolean
}>(), {
  open: false
})

const emit = defineEmits<{
  (e: 'closeOverlay'): void
}>()

function emitCloseDialogEvent() {
  emit('closeOverlay')
}
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="relative z-140">
      <!-- Backdrop -->
      <div
        @click="emitCloseDialogEvent"
        class="fixed inset-0 bg-secondary/70 backdrop-blur-sm transition-opacity duration-fast z-140 cursor-pointer"
      />

      <!-- Modal Dialog Container -->
      <div class="fixed inset-0 z-150 flex items-center justify-center p-4 pointer-events-none">
        <div
          class="w-full sm:max-w-lg bg-surface text-content rounded-ui-lg shadow-ui-elevated border border-ui-border overflow-hidden pointer-events-auto transform transition-all duration-fast"
          role="dialog"
          aria-modal="true"
        >
          <!-- Header -->
          <div class="flex items-center justify-between border-b border-ui-border py-3 px-6 bg-surface">
            <h3 class="text-base font-semibold text-content uppercase tracking-wide">
              <slot name="title" />
            </h3>
            <button
              type="button"
              @click="emitCloseDialogEvent"
              class="inline-flex items-center justify-center h-8 w-8 rounded-ui text-content-muted hover:text-content hover:bg-surface-muted transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              aria-label="Close dialog"
            >
              <UiIcon name="close" size="sm" />
            </button>
          </div>

          <!-- Content -->
          <div class="p-6 text-center place-items-center">
            <slot />
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
