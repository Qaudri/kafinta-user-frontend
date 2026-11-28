<template>
  <div ref="rootRef" class="relative inline-block text-left" @keydown.esc="closeMenu">
    <!-- Trigger Button (customizable) -->
    <div>
      <slot name="trigger" :open="open" :toggleMenu="toggleMenu" />
    </div>
    <!-- Dropdown Menu -->
    <transition name="fade">
      <div
        v-if="open"
        class="absolute right-0 z-20 mt-2 w-44 rounded-ui border border-ui-border bg-surface shadow-ui-elevated"
        role="menu"
      >
        <ul class="py-1">
          <li v-for="(item, idx) in items" :key="idx">
            <template v-if="item.separator">
              <hr class="my-1 border-ui-border" />
            </template>
            <template v-else>
              <button
                :class="[
                  'flex w-full items-center gap-2 px-4 py-2 text-left text-sm transition-colors duration-fast',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand',
                  item.disabled ? 'cursor-not-allowed opacity-55' : '',
                  item.danger
                    ? 'text-status-danger hover:bg-surface-muted focus:bg-surface-muted'
                    : 'text-content hover:bg-surface-muted focus:bg-surface-muted'
                ]"
                type="button"
                role="menuitem"
                @click="handleAction(item)"
                :disabled="item.disabled"
              >
                <UiIcon v-if="typeof item.icon === 'string'" :name="item.icon" size="sm" />
                <component v-else-if="item.icon" :is="item.icon" class="w-4 h-4" />
                <span>{{ item.label }}</span>
              </button>
            </template>
          </li>
        </ul>
      </div>
    </transition>
  </div>
</template>
<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
const props = defineProps({
  items: {
    type: Array,
    required: true // [{ label, icon, action, disabled, danger, separator }]
  }
})
const open = ref(false)
const rootRef = ref(null)

function toggleMenu() {
  open.value = !open.value
}
function closeMenu() {
  open.value = false
}
function handleAction(item) {
  if (item && typeof item.action === 'function' && !item.disabled) {
    item.action()
    closeMenu()
  }
}
// Close on outside click
function onClickOutside(event) {
  if (rootRef.value && !rootRef.value.contains(event.target)) {
    closeMenu()
  }
}
onMounted(() => {
  document.addEventListener('click', onClickOutside)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', onClickOutside)
})
</script>
<style scoped>
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.15s;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
</style>
