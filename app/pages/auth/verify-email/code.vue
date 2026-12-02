<template>
  <AuthFrame
    :title="mode === 'verify' ? 'Verify your email' : 'Change your email address'"
    :description="verificationDescription"
  >
      <div v-if="mode === 'verify'">
        <form @submit.prevent="handleVerifyWithCode" class="grid gap-6 mt-6 w-full">
          <div class="space-y-2">
            <FormOtpInput 
              ref="otpInput"
              v-model="code" 
              :length="6" 
              integerOnly 
              class="justify-between" 
              :error="codeError"
              @complete="autoSubmitHandler"
            />
            <p class="text-xs text-content-muted text-center">
              The code will expire in 10 minutes. You can request a new one anytime.
            </p>
          </div>
          <FormButton :loading="isLoading" loading-text="Verifying...">Verify Email</FormButton>
          <div class="flex flex-col items-center gap-2">
            <button
              type="button"
              @click="mode = 'changeEmail'"
              class="text-sm text-content-muted transition-colors duration-ui hover:text-brand"
              :disabled="isLoading"
            >
              Use a different email address
            </button>
            <button
              type="button"
              @click="resendCode"
              class="text-sm text-brand hover:underline disabled:cursor-not-allowed disabled:opacity-50"
              :disabled="resendCooldown > 0 || isLoading"
            >
              {{ resendCooldown > 0 ? `Resend code in ${resendCooldown}s` : 'Resend verification code' }}
            </button>
          </div>
        </form>
        <!-- Troubleshooting Section -->
        <div class="mt-6 rounded-ui border border-ui-border bg-surface-muted p-4">
          <h2 class="mb-2 text-sm font-medium text-content">Didn't receive the email?</h2>
          <ul class="space-y-1 text-xs text-content-muted">
            <li>• Check your spam or junk folder</li>
            <li>• Make sure you entered the correct email address</li>
            <li>• Wait a few minutes - emails can take time to arrive</li>
            <li>• Try requesting a new code above</li>
          </ul>
        </div>
      </div>

      <div v-else-if="mode === 'changeEmail'">
        <form @submit.prevent="handleChangeEmail" class="space-y-3 mt-6">
          <FormInput
            label="New Email"
            type="email"
            v-model:inputValue="newEmail"
            :error="changeEmailErrors.email || undefined"
            class="w-full"
          />
          <FormInput
            label="Password"
            type="password"
            v-model:inputValue="password"
            :error="changeEmailErrors.password || undefined"
            class="w-full"
          />
          <FormButton :loading="isLoading" loading-text="Updating...">Update Email</FormButton>
          <button type="button" @click="mode = 'verify'" class="text-sm text-brand hover:underline block mx-auto mt-2">Back to verification</button>
        </form>
      </div>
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
const {
  code,
  isLoading,
  resendCooldown,
  codeError,
  userEmail,
  initializeEmail,
  verifyWithCode,
  resendCode: resendCodeComposable,
  updateEmail,
} = useEmailVerification();

const mode = ref('verify');
const newEmail = ref('');
const password = ref('');
const changeEmailErrors = ref({ email: '', password: '' });
const otpInput = ref(null);
const isRedirecting = ref(false);
const verificationDescription = computed(() => {
  if (mode.value !== 'verify') return undefined

  if (route.query.verificationEmailStatus === 'failed') {
    return `We couldn't send a verification code to ${userEmail.value}. Request another code below.`
  }

  if (route.query.verificationEmailStatus === 'unknown') {
    return `We couldn't confirm whether a verification code was sent to ${userEmail.value}. Check your inbox or request another code below.`
  }

  return `We sent a verification code to ${userEmail.value}. Enter it below to verify your account.`
})

function handleVerificationStorageChange(event) {
  if (
    event.key === 'kafinta_verified' &&
    event.newValue === 'true' &&
    authStore.isAuthenticated &&
    !authStore.isVerified
  ) {
    authStore.setVerified(true);
    navigateToDashboard();
  }
}

// Initialize on mount
onMounted(async () => {
  window.addEventListener('storage', handleVerificationStorageChange);

  // If user is already verified, redirect them to dashboard
  if (authStore.isAuthenticated && authStore.isVerified) {
    await navigateToDashboard();
    return;
  }

  // Initialize user email
  initializeEmail(route.query.email);

  // Auto-focus the OTP input after a short delay
  setTimeout(() => {
    if (otpInput.value) {
      otpInput.value.focus();
    }
  }, 500);
});

onBeforeUnmount(() => {
  window.removeEventListener('storage', handleVerificationStorageChange);
});

// Resend code with focus callback
async function resendCode() {
  await resendCodeComposable(() => {
    // Focus the OTP input after resending
    if (otpInput.value) {
      otpInput.value.focus();
    }
  });
}

// Navigate to dashboard
async function navigateToDashboard() {
  if (isRedirecting.value) return;
  isRedirecting.value = true;
  const authApi = useAuthApi();
  await authApi.navigateToDashboard();
}

async function handleChangeEmail() {
  changeEmailErrors.value = { email: '', password: '' };
  if (!newEmail.value) {
    changeEmailErrors.value.email = 'Email is required.';
  }
  if (!password.value) {
    changeEmailErrors.value.password = 'Password is required.';
  }
  if (changeEmailErrors.value.email || changeEmailErrors.value.password) return;
  const result = await updateEmail(newEmail.value, password.value);
  if (result.success) {
    mode.value = 'verify';
    newEmail.value = '';
    password.value = '';
  }
}

async function handleVerifyWithCode() {
  const result = await verifyWithCode();
  if (result) {
    await navigateToDashboard();
  }
}

function autoSubmitHandler() {
  handleVerifyWithCode();
}
</script>
