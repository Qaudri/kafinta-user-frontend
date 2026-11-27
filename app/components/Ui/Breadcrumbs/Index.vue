<template>
  <nav aria-label="Breadcrumb">
    <ol class="flex flex-wrap items-center gap-2 text-sm text-content-muted">
      <li>
        <slot name="home">
          <nuxt-link :to="homeRoute" class="inline-flex rounded-ui-sm transition-colors duration-fast hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand" aria-label="Home">
            <UiIcon name="home" size="sm" />
          </nuxt-link>
        </slot>
      </li>

      <template v-for="(item, index) in validatedModel" :key="index">
        <li aria-hidden="true">
          <UiIcon name="chevron-right" size="xs" class="text-content-muted" />
        </li>

        <li>
          <nuxt-link
            v-if="item.route && !item.active"
            :to="item.route"
            :class="getBreadcrumbItemClass(item)"
          >
            {{ item.label }}
          </nuxt-link>
          <span
            v-else
            :class="getBreadcrumbItemClass(item)"
            :aria-current="item.active ? 'page' : undefined"
          >
            {{ item.label }}
          </span>
        </li>
      </template>
    </ol>
  </nav>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  model: {
    type: Array,
    default: () => [],
    validator: (value) => {
      return value.every(item =>
        typeof item === 'object' &&
        'label' in item &&
        typeof item.label === 'string'
      );
    }
  },
  homeRoute: {
    type: [String, Object],
    default: '/'
  }
});

// The last breadcrumb represents the current page.
const validatedModel = computed(() => {
  const items = props.model.map((item, index, array) => ({
    ...item,
    label: item.label || 'Unnamed',
    route: item.route || null,
    active: index === array.length - 1
  }));

  return items;
});

const getBreadcrumbItemClass = (item) => {
  if (item.active) {
    return 'font-medium text-brand';
  }

  return item.route
    ? 'text-content-muted transition-colors duration-fast hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand'
    : 'text-content-muted';
};
</script>