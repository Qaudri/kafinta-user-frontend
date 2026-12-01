<script setup lang="ts">
import { computed, onBeforeUnmount, watch } from 'vue'

const props = withDefaults(defineProps<{
  openDialog?: boolean
  footerButtons?: boolean
  scrollable?: boolean
  cancelText?: string
  okText?: string
  okDisabled?: boolean
  width?: 'sm' | 'md' | 'lg' | 'full'
}>(), {
  openDialog: false,
  footerButtons: false,
  scrollable: false,
  cancelText: 'Cancel',
  okText: 'Ok',
  okDisabled: false,
  width: 'md'
})

const emit = defineEmits<{
  (e: 'closeDrawer'): void
  (e: 'ok'): void
}>()

const widthClasses: Record<'sm' | 'md' | 'lg' | 'full', string> = {
  sm: 'w-full sm:w-80',
  md: 'w-full sm:w-96 md:w-[28rem]',
  lg: 'w-full sm:w-[32rem] md:w-[38rem]',
  full: 'w-full'
}

const drawerClass = computed(() => widthClasses[props.width])

function emitCloseDialogEvent() {
  emit('closeDrawer')
}

function emitOkEvent() {
  emit('ok')
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.openDialog) {
    emitCloseDialogEvent()
  }
}

watch(
  () => props.openDialog,
  (isOpen) => {
    if (!import.meta.client) return
    if (isOpen) {
      document.addEventListener('keydown', handleKeydown)
    } else {
      document.removeEventListener('keydown', handleKeydown)
    }
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  if (import.meta.client) {
    document.removeEventListener('keydown', handleKeydown)
  }
})
</script>

<template>
  <Teleport to="body">
    <div v-if="openDialog" class="relative z-140">
      <!-- Backdrop -->
      <transition name="fade">
        <div
          v-if="openDialog"
          @click="emitCloseDialogEvent"
          class="fixed inset-0 h-screen w-full bg-secondary/70 backdrop-blur-sm z-140 cursor-pointer transition-opacity duration-fast"
        />
      </transition>

      <!-- Drawer Panel -->
      <div
        v-if="openDialog"
        :class="drawerClass"
        class="fixed top-0 right-0 h-full bg-surface text-content z-150 shadow-ui-elevated border-l border-ui-border flex flex-col transform transition-transform duration-ui"
      >
        <!-- Header -->
        <div class="flex justify-between items-center border-b border-ui-border py-3 pl-6 pr-3 bg-surface">
          <h3 class="text-base font-semibold text-content uppercase tracking-wide">
            <slot name="title" />
          </h3>
          <button
            @click="emitCloseDialogEvent"
            class="inline-flex items-center justify-center h-8 w-8 rounded-ui text-content-muted hover:text-content hover:bg-surface-muted transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            aria-label="Close dialog"
            type="button"
          >
            <UiIcon name="close" size="sm" />
          </button>
        </div>

        <!-- Drawer Content -->
        <div
          class="p-6 flex-1"
          :class="scrollable ? 'overflow-y-auto' : ''"
        >
          <slot />
        </div>

        <!-- Optional Footer Buttons -->
        <div v-if="footerButtons" class="border-t border-ui-border p-4 flex gap-3 bg-surface">
          <UiButton
            variant="outline"
            class="flex-1"
            @click="emitCloseDialogEvent"
          >
            {{ cancelText }}
          </UiButton>
          <UiButton
            variant="primary"
            class="flex-1"
            :disabled="okDisabled"
            @click="emitOkEvent"
          >
            {{ okText }}
          </UiButton>
        </div>
      </div>
    </div>
  </Teleport>
</template>
