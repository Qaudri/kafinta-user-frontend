<script setup lang="ts">
import { ref } from 'vue'

useHead({
  title: 'Response Component Preview | Kafinta'
})

const lastAction = ref('')

function handleAction(action: string) {
  lastAction.value = action
}
</script>

<template>
  <main class="min-h-screen bg-surface text-content">
    <Container :addTopBottomPadding="false" class="border-b border-ui-border py-5">
      <div class="flex items-center justify-between gap-4">
        <div>
          <p class="text-xs font-medium uppercase tracking-wider text-brand">
            Temporary preview
          </p>
          <h1 class="mt-1 text-2xl font-semibold">Response states</h1>
        </div>
        <UiThemeToggle />
      </div>
    </Container>

    <Container>
      <p class="mb-8 max-w-2xl text-content-muted">
        Compare the shared response layout across status and loading states. Switch themes to check semantic colors.
      </p>

      <div class="grid gap-6 lg:grid-cols-2">
        <UiResponse
          status="error"
          title="Oops!"
          description="Something went wrong. Please check your information and try again."
          action-label="Try again"
          @action="handleAction('error')"
        />

        <UiResponse
          status="success"
          title="Success!"
          description="Your action was completed successfully. Great job!"
          action-label="Go home"
          @action="handleAction('success')"
        />

        <UiResponse
          status="warning"
          title="Review before continuing"
          description="This change may affect your account. Check the details before proceeding."
          action-label="Review details"
          @action="handleAction('warning')"
        />

        <UiResponse
          status="loading"
          title="Signing you in"
          description="Please wait while we finish setting up your session."
        />
      </div>

      <p v-if="lastAction" class="mt-6 text-center text-sm text-content-muted" role="status">
        {{ lastAction === 'error' ? 'Error action clicked.' : `${lastAction} action clicked.` }}
      </p>
    </Container>
  </main>
</template>
