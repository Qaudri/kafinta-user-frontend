<template>
  <LayoutsDashboard mode="buyer">
    <div class="mx-auto max-w-3xl">
      <header class="mb-8">
        <UiTypographyH2>Appearance</UiTypographyH2>
        <UiTypographyP class="mt-2 text-content-muted">
          Choose how Kafinta looks on this device.
        </UiTypographyP>
      </header>

      <section class="rounded-ui border border-ui-border bg-surface p-5 sm:p-6" aria-labelledby="theme-heading">
        <div class="mb-5">
          <h3 id="theme-heading" class="text-base font-semibold text-content">Theme</h3>
          <p class="mt-1 text-sm text-content-muted">
            Use the toggle to switch between light and dark themes.
          </p>
        </div>
        <UiThemeToggle />
      </section>
    </div>
  </LayoutsDashboard>
</template>
<script setup>
definePageMeta({
  middleware: ['auth'],
  requiresAuth: true,
  requiresVerification: true
});

useHead({
  title: 'Account Settings | Kafinta',
  meta: [
    { name: 'description', content: 'Manage your Kafinta account settings' }
  ]
});
</script>