<template>
  <footer class="border-t border-ui-border bg-surface text-content w-full">
    <Container class="grid grid-cols-2 gap-5 py-8 lg:grid-cols-4">
      <div class="flex flex-col gap-2 text-left items-start">
        <h4 class="uppercase text-content text-base font-medium mb-2">Company</h4>
        <NuxtLink to="#" class="text-content-muted hover:text-brand hover:underline underline-offset-4">About</NuxtLink>
        <NuxtLink to="#" class="text-content-muted hover:text-brand hover:underline underline-offset-4">Privacy Policy</NuxtLink>
        <NuxtLink to="#" class="text-content-muted hover:text-brand hover:underline underline-offset-4">Terms of Service</NuxtLink>
        <NuxtLink to="#" class="text-content-muted hover:text-brand hover:underline underline-offset-4">Copyright & Trademark</NuxtLink>
        <NuxtLink to="#" class="text-content-muted hover:text-brand hover:underline underline-offset-4">Intellectual Property Claims</NuxtLink>
      </div>

      <div class="flex flex-col gap-2 items-start">
        <h4 class="uppercase text-content text-base font-medium mb-2">Services</h4>
        <NuxtLink to="#" class="text-content-muted hover:text-brand hover:underline underline-offset-4">Shop Products</NuxtLink>
        <NuxtLink to="#" class="text-content-muted hover:text-brand hover:underline underline-offset-4">Products Pricing</NuxtLink>
        <NuxtLink to="#" class="text-content-muted hover:text-brand hover:underline underline-offset-4">Hire Artisans</NuxtLink>
        <NuxtLink to="#" class="text-content-muted hover:text-brand hover:underline underline-offset-4">Become a Seller</NuxtLink>
        <NuxtLink to="#" class="text-content-muted hover:text-brand hover:underline underline-offset-4">Join as an Artisan</NuxtLink>
      </div>

      <div class="flex flex-col gap-2 items-start">
        <h4 class="uppercase text-content text-base font-medium mb-2">Support</h4>
        <NuxtLink to="#" class="text-content-muted hover:text-brand hover:underline underline-offset-4">Help & Support</NuxtLink>
        <NuxtLink to="#" class="text-content-muted hover:text-brand hover:underline underline-offset-4">Trust & Safety</NuxtLink>
        <NuxtLink to="#" class="text-content-muted hover:text-brand hover:underline underline-offset-4">Your Orders</NuxtLink>
        <NuxtLink to="#" class="text-content-muted hover:text-brand hover:underline underline-offset-4">Shipping & Delivery</NuxtLink>
        <NuxtLink to="#" class="text-content-muted hover:text-brand hover:underline underline-offset-4">Return Policy</NuxtLink>
      </div>

      <div class="flex flex-col gap-2">
        <h4 class="uppercase text-content text-base font-medium mb-2 items-start">Download Apps</h4>
        <img src="/images/icons/apple.svg" class="w-36" alt="">
        <img src="/images/icons/google.svg" class="w-36" alt="">
      </div>
    </Container>

    <Container
      :addTopBottomPadding="false"
      class="flex flex-col items-center gap-5 border-t border-ui-border py-6 sm:flex-row sm:justify-between"
    >
      <div class="flex flex-col items-center gap-3 sm:flex-row sm:gap-4">
        <NavigationLogo class="m-0 w-28" />
        <p class="text-center text-xs text-content-muted sm:text-left sm:text-sm">
          &copy; {{ new Date().getFullYear() }} Kafinta. All rights reserved.
        </p>
      </div>

      <div class="flex items-center justify-center gap-3 sm:justify-end">
        <span class="flex h-9 w-9 items-center justify-center rounded-ui bg-surface-muted transition-colors duration-ui hover:bg-ui-border">
          <img src="/images/logos/facebook_f.svg" class="h-4 w-4 opacity-60 invert dark:invert-0" alt="">
        </span>
        <span class="flex h-9 w-9 items-center justify-center rounded-ui bg-surface-muted transition-colors duration-ui hover:bg-ui-border">
          <img src="/images/logos/twitter.svg" class="h-4 w-4 opacity-60 invert dark:invert-0" alt="">
        </span>
        <span class="flex h-9 w-9 items-center justify-center rounded-ui bg-surface-muted transition-colors duration-ui hover:bg-ui-border">
          <img src="/images/logos/instagram.svg" class="h-4 w-4 opacity-60 invert dark:invert-0" alt="">
        </span>
      </div>
    </Container>
  </footer>
</template>
