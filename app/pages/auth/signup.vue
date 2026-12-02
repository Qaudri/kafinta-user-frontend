<template>
  <AuthFrame title="Create your account" description="You are just a few steps away.">
      <form @submit.prevent="handleSignup" class="grid gap-4">
        <FormInput
          label="Email"
          type="email"
          v-model:inputValue="email"
          autocomplete="email"
          class="w-full"
          :error="errors.email ? (Array.isArray(errors.email) ? errors.email.join(' ') : (typeof errors.email === 'string' ? errors.email : '')) : undefined"
        />
        <FormInput
          label="Username"
          type="text"
          v-model:inputValue="username"
          autocomplete="username"
          class="w-full"
          :error="errors.username ? (Array.isArray(errors.username) ? errors.username.join(' ') : (typeof errors.username === 'string' ? errors.username : '')) : undefined"
        />
        <FormInput
          label="Password"
          type="password"
          v-model:inputValue="password"
          autocomplete="new-password"
          class="w-full"
          :error="errors.password ? (Array.isArray(errors.password) ? errors.password.join(' ') : (typeof errors.password === 'string' ? errors.password : '')) : undefined"
        />

        <FormButton :loading="buttonLoading" loading-text="Signing up...">Sign Up</FormButton>
        <p class="text-sm -mt-2 text-center text-content-muted">Already a member? <NuxtLink to="/auth/login" class="transition-colors duration-ui hover:text-brand">Sign in</NuxtLink></p>
      </form>

      <AuthOAuthButtons />
  </AuthFrame>
</template>

<script setup>
definePageMeta({
  middleware: ['auth'],
  authOnly: true
});

useHead({
  title: 'Sign Up | Kafinta',
  meta: [
    { name: 'description', content: 'Create your Kafinta account to start buying and selling products' }
  ]
});

import { useRouter } from 'vue-router';
import { ref } from "vue";
import { useAppToast } from "~/utils/toastify";

const buttonLoading = ref(false);
const router = useRouter();
const toast = useAppToast();
const errors = ref({});

const email = ref('');
const username = ref('');
const password = ref('');

async function handleSignup() {
  try {
    buttonLoading.value = true;
    errors.value = {};

    // Required field validation
    let hasError = false;
    const normalizedEmail = email.value.trim();
    if (!normalizedEmail) {
      errors.value.email = 'Email is required.';
      hasError = true;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      errors.value.email = 'Enter a valid email address.';
      hasError = true;
    }
    if (!username.value) {
      errors.value.username = 'Username is required.';
      hasError = true;
    }
    if (!password.value) {
      errors.value.password = 'Password is required.';
      hasError = true;
    }

    // Password validation: at least one uppercase and one special character
    const uppercaseRegex = /[A-Z]/;
    const specialCharRegex = /[^A-Za-z0-9]/;
    if (password.value && (!uppercaseRegex.test(password.value) || !specialCharRegex.test(password.value))) {
      errors.value.password = 'Password must include at least one uppercase letter and one special character.';
      hasError = true;
    }

    if (hasError) {
      return;
    }

    const response = await useCustomFetch('/api/user/signup', {
      method: 'POST',
      body: {
        email: normalizedEmail,
        password: password.value,
        username: username.value
      }
    });

    if (response.status === 'success') {
      // Handle auth success (no longer async)
      const authApi = useAuthApi();
      authApi.handleAuthSuccess(response);

      // Transfer guest cart items to authenticated user's cart
      const { useGuestCart } = await import('~/composables/useGuestCart');
      const { useCartApi } = await import('~/composables/useCartApi');
      const guestCart = useGuestCart();
      const cartApi = useCartApi();

      guestCart.loadCart();
      if (guestCart.items.value.length > 0) {
        try {
          await cartApi.transferGuestCart(guestCart.items.value);
          guestCart.clearCart();
          toast.success('Your cart items have been transferred');
        } catch (error) {
          console.error('Failed to transfer guest cart:', error);
          // Don't block signup if cart transfer fails
        }
      }

      if (response.data?.verification_email_sent === true) {
        toast.success(response.message || 'Account created successfully. Check your email for a verification code.');
      } else if (response.data?.verification_email_sent === false) {
        toast.warn('Your account was created, but we could not send the verification email. You can request another code on the next page.');
      } else {
        toast.warn('Your account was created, but the verification email status is unknown. Check your inbox or request another code.');
      }

      await router.push({
        path: '/auth/verify-email/code',
        query: {
          email: normalizedEmail,
          verificationEmailStatus: typeof response.data?.verification_email_sent === 'boolean'
            ? response.data.verification_email_sent ? 'sent' : 'failed'
            : 'unknown'
        }
      });
    } else {
      errors.value = response.errors || {};
      toast.error(response?.message || 'Signup failed');
    }
  } catch (err) {
    console.error('Signup error:', err);

    // Extract backend error message from the error response
    errors.value = err?.data?.errors || {};
    const errorMessage = err?.data?.message || err?.message || 'An unexpected error occurred';
    toast.error(errorMessage);
  } finally {
    buttonLoading.value = false;
  }
}
</script>
