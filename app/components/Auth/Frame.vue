<script setup lang="ts">
withDefaults(defineProps<{
  title?: string
  description?: string
  card?: boolean
}>(), {
  title: undefined,
  description: undefined,
  card: true
})
</script>

<template>
  <div class="flex min-h-screen flex-col items-center bg-surface-subtle px-4 py-8 text-content sm:py-12">
    <header class="mb-8 flex w-full max-w-md items-center justify-between">
      <NuxtLink to="/" aria-label="Kafinta home" class="block w-40">
        <NavigationLogo class="w-full" />
      </NuxtLink>
      <UiThemeToggle />
    </header>

    <main
      class="my-auto w-full max-w-md"
      :class="card ? 'rounded-ui border border-ui-border bg-surface p-6 sm:p-8' : ''"
    >
      <div v-if="card && (title || description)" class="mb-6 text-center">
        <h1 v-if="title" class="text-2xl font-semibold tracking-tight text-content sm:text-3xl">
          {{ title }}
        </h1>
        <p v-if="description" class="mt-2 text-sm leading-6 text-content-muted">
          {{ description }}
        </p>
      </div>
      <slot />
    </main>

    <footer class="mt-8 text-center text-sm text-content-muted">
      <NuxtLink to="/" class="transition-colors duration-ui hover:text-brand">
        Return to Kafinta
      </NuxtLink>
    </footer>
  </div>
</template>
