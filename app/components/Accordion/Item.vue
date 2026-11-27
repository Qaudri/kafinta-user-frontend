<template>
  <li
    class="accordion__item"
    :class="container_class"
    :style="container_styles"
  >
    <button
      type="button"
      class="accordion__trigger"
      :class="[trigger_class, { accordion__trigger_active: visible }]"
      @click="open"
      :aria-expanded="visible"
      :disabled="disabled"
      :style="trigger_styles"
    >
      <slot name="accordion-trigger"></slot>
      <UiIcon name="chevron-down" :class="visible ? 'rotate-180' : ''" class="text-content-muted transition-transform duration-ui" />
    </button>

    <transition
      name="accordion"
      @enter="start"
      @after-enter="end"
      @before-leave="start"
      @after-leave="end"
    >
      <div
        class="accordion__content"
        :class="content_class"
        :style="content_styles"
        v-show="visible"
      >
        <slot name="accordion-content"></slot>
      </div>
    </transition>
  </li>
</template>


<script>
export default {
  props: {
    disabled: {
      default: false,
      type: Boolean,
    },

    active: {
      default: false,
      type: Boolean,
    },

    container_class: {
      type: String,
    },

    trigger_class: {
      type: String,
    },

    content_class: {
      type: String,
    },

    container_styles: {
      type: String,
    },

    trigger_styles: {
      type: String,
    },

    content_styles: {
      type: String,
    },
  },

  inject: ["allowMultiple", "Items"],

  data() {
    return {
      item: {
        active: false,
        rotate: false,
        id: this.generateRandomNumber(),
      },
    };
  },

  computed: {
    visible() {
      return this.item.active;
    },
  },
  methods: {
    generateRandomNumber() {
      let count = 0;
      return count++;
    },

    async activateFirstItem(){
      if(this.active){
        this.item.active = true
        this.item.rotate = true
      }
      return true;
    },

    open() {
      if (this.disabled) {
        return;
      }

      if (this.allowMultiple) {
        this.item.active = !this.item.active;
        this.item.rotate = this.item.active;
        return;
      }

      const shouldOpen = !this.item.active;
      this.Items.forEach(item => {
          item.active = false
          item.rotate = false
      });

      this.item.active = shouldOpen;
      this.item.rotate = shouldOpen;
    },
    start(el) {
      el.style.height = el.scrollHeight + "px";
    },
    end(el) {
      el.style.height = "";
    },
  },
  created() {
    this.activateFirstItem().then(() => {
      this.Items.push(this.item);
    })
  },
};
</script>

<style>
.accordion__item {
  cursor: pointer;
  position: relative;
}

.accordion__trigger {
  width: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.accordion__trigger:focus-visible {
  outline: 2px solid rgb(var(--color-brand));
  outline-offset: 2px;
}

.accordion__trigger:disabled {
  cursor: not-allowed;
}

.accordion__content ul {
  padding: 0;
  margin: 0;
}

.accordion-enter-active,
.accordion-leave-active {
  will-change: height, opacity;
  transition: height 0.3s ease, opacity 0.3s ease;
  overflow: hidden;
}

.accordion-enter,
.accordion-leave-to {
  height: 0 !important;
  opacity: 0;
}
</style>