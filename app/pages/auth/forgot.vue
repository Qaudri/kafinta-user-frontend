<template>
  <AuthFrame
    :card="!passwordUpdated"
    :title="verification_passed ? 'Choose a new password' : 'Reset your password'"
    :description="verification_passed ? 'Choose a new password to use with your account.' : 'Enter your email to receive a verification code.'"
  >
      <UiResponse
        v-if="passwordUpdated"
        status="success"
        title="Password updated"
        description="Your password has been changed. You can now sign in with your new password."
        action-label="Sign in"
        @action="goToLogin"
      />

      <template v-else-if="!verification_passed">
        <form v-if="!codeSent" @submit.prevent="requestCode" class="grid gap-4">
          <FormInput
            label="Email"
            type="email"
            v-model:inputValue="email"
            autocomplete="email"
            class="w-full"
            :error="emailError || undefined"
          />
          <FormButton :loading="loadingState" loading-text="Sending...">Send Reset Code</FormButton>
          <button type="button" class="text-sm text-brand hover:underline" @click="codeSent = true">Have a code already?</button>
        </form>

        <form v-else @submit.prevent="verify" class="grid gap-4">
          <p class="text-sm text-center text-content-muted">Enter the 6-digit code sent to your email</p>
          <FormOtpInput v-model="code" :length="6" integerOnly :error="codeError" />
          <FormButton :loading="loadingState" loading-text="Verifying...">Verify Code</FormButton>
          <button
            type="button"
            @click="changeEmail"
            class="text-sm text-brand hover:underline text-center"
          >
            Change email
          </button>
        </form>
      </template>

      <form v-else @submit.prevent="updatePassword" class="grid gap-4">
        <FormInput
          label="New password"
          type="password"
          v-model:inputValue="new_password"
          autocomplete="new-password"
          :error="newPasswordError || undefined"
        />
        <FormInput
          label="Confirm password"
          type="password"
          v-model:inputValue="confirm_password"
          autocomplete="new-password"
          :error="confirmPasswordError || undefined"
        />
        <FormButton :loading="loadingStatePassword" loading-text="Updating...">Update Password</FormButton>
      </form>
  </AuthFrame>
</template>

<script setup>
definePageMeta({
  middleware: ['auth'],
  authOnly: true // Only allow unauthenticated users
});

useHead({
  title: 'Forgot Password | Kafinta',
  meta: [
    { name: 'description', content: 'Reset your Kafinta account password' }
  ]
});

import { ref, onBeforeUnmount, onMounted } from "vue";
import { useRouter, useRoute } from 'vue-router';
import { useAppToast } from "~/utils/toastify";

const router = useRouter();
const route = useRoute();
const toast = useAppToast();

const code = ref('');
const codeSent = ref(false);
const verification_passed = ref(false);
const passwordUpdated = ref(false);
const loadingState = ref(false);
const loadingStatePassword = ref(false);
const new_password = ref('');
const confirm_password = ref('');
const confirmPasswordError = ref('');
const newPasswordError = ref('');
const email = ref('');
const emailError = ref('');
const codeError = ref('');
const token = ref('');
let redirectTimer;

onBeforeUnmount(() => {
  if (redirectTimer) clearTimeout(redirectTimer);
});

// Restore the token-reset flow from its link; the code-reset flow stays in memory.
onMounted(() => {
  if (typeof route.query.token === 'string') {
    token.value = route.query.token;
    verification_passed.value = true;
  }
});

async function requestCode() {
  emailError.value = '';
  if (!email.value) {
    emailError.value = 'Please enter your email address';
    toast.error(emailError.value);
    return;
  }

  loadingState.value = true;

  try {
    // Direct API call in the page component
    const response = await useCustomFetch('/api/forgot-password', {
      method: 'POST',
      body: { email: email.value }
    });

    if (response?.success) {
      codeSent.value = true;
      code.value = '';
      toast.success(response.message || 'Verification code sent to your email');
    } else {
      toast.error(response?.message || 'Failed to send verification code');
    }
  } catch (err) {
    console.error('Request code error:', err);

    // Extract backend error message from the error response
    const errorMessage = err?.data?.message || err?.message || 'An unexpected error occurred. Please try again.';
    toast.error(errorMessage);
  } finally {
    loadingState.value = false;
  }
}

function changeEmail() {
  codeSent.value = false;
  code.value = '';
  codeError.value = '';
}

async function verify() {
  if (!code.value || code.value.length !== 6) {
    codeError.value = 'Please enter a valid 6-digit verification code';
    toast.error('Please enter a valid 6-digit verification code');
    return;
  }

  loadingState.value = true;
  codeError.value = '';

  try {
    // Direct API call in the page component
    const response = await useCustomFetch('/api/verify-reset-code', {
      method: 'POST',
      body: { code: code.value }
    });

    if (response.status === 'success') {
      verification_passed.value = true;
      toast.success(response.message || 'Code verified successfully');
    } else {
      codeError.value = Array.isArray(response.errors?.code) ? response.errors.code.join(' ') : (typeof response.errors?.code === 'string' ? response.errors.code : (response?.message || 'Invalid verification code'));
      toast.error(response?.message || 'Invalid verification code');
    }
  } catch (err) {
    console.error('Verification error:', err);

    // Extract backend error message from the error response
    codeError.value = err?.data?.errors?.code ? (Array.isArray(err.data.errors.code) ? err.data.errors.code.join(' ') : err.data.errors.code) : (err?.data?.message || err?.message || 'An unexpected error occurred. Please try again.');
    toast.error(err?.data?.message || err?.message || 'An unexpected error occurred. Please try again.');
  } finally {
    loadingState.value = false;
  }
}

async function updatePassword() {
  newPasswordError.value = '';
  confirmPasswordError.value = '';

  if (!new_password.value) {
    newPasswordError.value = 'Please enter a new password';
    toast.error(newPasswordError.value);
    return;
  }

  if (new_password.value.length < 8) {
    newPasswordError.value = 'Password must be at least 8 characters long';
    toast.error(newPasswordError.value);
    return;
  }

  if (new_password.value !== confirm_password.value) {
    confirmPasswordError.value = 'Passwords do not match';
    return;
  } else {
    confirmPasswordError.value = '';
  }

  loadingStatePassword.value = true;

  try {
    // Direct API call in the page component
    const response = await useCustomFetch(token.value
      ? '/api/reset-password/token'
      : '/api/reset-password/code', {
      method: 'POST',
      body: token.value
        ? {
            token: token.value,
            password: new_password.value,
            password_confirmation: confirm_password.value
          }
        : {
            code: code.value,
            password: new_password.value,
            password_confirmation: confirm_password.value
          }
    });

    if (response?.success) {
      passwordUpdated.value = true;

      // Redirect to login page after a short delay
      redirectTimer = setTimeout(() => {
        router.push('/auth/login');
      }, 1500);
    } else {
      toast.error(response?.message || 'Failed to update password');
    }
  } catch (err) {
    console.error('Password update error:', err);

    // Extract backend error message from the error response
    const errorMessage = err?.data?.message || err?.message || 'An unexpected error occurred. Please try again.';
    toast.error(errorMessage);
  } finally {
    loadingStatePassword.value = false;
  }
}

function goToLogin() {
  if (redirectTimer) clearTimeout(redirectTimer);
  router.push('/auth/login');
}
</script>
