<template>
  <AuthFrame :card="false">
    <UiResponse
      :status="verificationStatus"
      :title="responseTitle"
      :description="responseDescription"
      :action-label="responseActionLabel"
      @action="handleResponseAction"
    />
  </AuthFrame>
</template>

<script setup>
definePageMeta({
  middleware: ['auth'],
  isVerifyRoute: true
});

useHead({
  title: 'Verify Email | Kafinta',
  meta: [
    { name: 'description', content: 'Verify your email address to complete your Kafinta account setup' }
  ]
});

import { computed, ref, onBeforeUnmount, onMounted } from "vue";
import { useAuthStore } from '~/stores/auth';
import { useEmailVerification } from "~/composables/useEmailVerification";
import { useAuthApi } from "~/composables/useAuthApi";

const authStore = useAuthStore();
const route = useRoute();
const router = useRouter();

const { verifyWithToken } = useEmailVerification();

const verificationStatus = ref<'loading' | 'success' | 'error'>('loading');
const errorMessage = ref('');
let redirectTimer;

onBeforeUnmount(() => {
  if (redirectTimer) clearTimeout(redirectTimer);
});

const responseTitle = computed(() => ({
  loading: 'Verifying your email',
  success: 'Email verified',
  error: 'Verification failed'
}[verificationStatus.value]))

const responseDescription = computed(() => ({
  loading: 'Please wait while we verify your email address.',
  success: 'Your email has been successfully verified.',
  error: errorMessage.value
}[verificationStatus.value]))

const responseActionLabel = computed(() => verificationStatus.value === 'success'
  ? 'Continue to dashboard'
  : verificationStatus.value === 'error'
    ? 'Enter code instead'
    : undefined)

// Handle token verification on mount
onMounted(async () => {
  // If user is already verified, redirect them to dashboard
  if (authStore.isAuthenticated && authStore.isVerified) {
    await navigateToDashboard();
    return;
  }

  // Get token from URL
  const token = route.query.token;

  if (!token || Array.isArray(token)) {
    // No token provided, redirect to code verification
    await router.push('/auth/verify-email/code');
    return;
  }

  // Verify the token
  await handleTokenVerification(token);
});

// Handle token verification
async function handleTokenVerification(token) {
  verificationStatus.value = 'loading';

  const result = await verifyWithToken(token);

  if (result.success) {
    verificationStatus.value = 'success';
    // Auto-redirect after 2 seconds to allow UI to update
    redirectTimer = setTimeout(async () => {
      await navigateToDashboard();
    }, 2000);
  } else {
    verificationStatus.value = 'error';
    errorMessage.value = result.message;
  }
}

// Navigate to dashboard
async function navigateToDashboard() {
  const authApi = useAuthApi();
  await authApi.navigateToDashboard();
}

function handleResponseAction() {
  if (verificationStatus.value === 'success') {
    if (redirectTimer) clearTimeout(redirectTimer);
    navigateToDashboard()
  } else if (verificationStatus.value === 'error') {
    router.push('/auth/verify-email/code')
  }
}
</script>

