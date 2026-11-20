<template>
  <footer class="border-t border-ui-border bg-surface text-content w-full">
    <Container class="grid grid-cols-2 lg:grid-cols-4 gap-5 max-w-7xl mx-auto py-8">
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

    <Container :addTopBottomPadding="false" class="border-t border-ui-border py-6 grid gap-6 md:grid-cols-3 md:items-center">
      <div class="flex items-center gap-5 md:justify-self-start">
        <NavigationLogo class="m-0 w-28" />
        <UiTypographyP :small_text="true" class="text-content-muted text-xs md:text-sm">&copy; Kafinta {{ new Date().getFullYear() }}</UiTypographyP>
      </div>

      <div class="flex items-center gap-3 md:justify-self-center">
        
          <div class="duration-500 ease-in-out cursor-pointer h-9 w-9 bg-surface-muted hover:bg-ui-border rounded-ui flex justify-center items-center">
            <img src="/images/logos/facebook_f.svg" class="w-6 h-6" alt="">
          </div>
        

        
          <div class="duration-500 ease-in-out cursor-pointer h-9 w-9 bg-surface-muted hover:bg-ui-border rounded-ui flex justify-center items-center">
            <img src="/images/logos/twitter.svg" class="w-6 h-6" alt="">
          </div>
        

        
          <div class="duration-500 ease-in-out cursor-pointer h-9 w-9 bg-surface-muted hover:bg-ui-border rounded-ui flex justify-center items-center">
            <img src="/images/logos/instagram.svg" class="w-6 h-6" alt="">
          </div>
        
      </div>

      <div class="flex items-center gap-3 md:justify-self-end">
        <span class="sr-only">Appearance</span>
        <UiThemeToggle />
      </div>
    </Container>
  </footer>
</template>
