<template>
  <div> 
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useAuthStore } from '~/stores/auth'

// Set default title and meta
useHead({
  title: 'Kafinta | Home & Furniture Marketplace',
  meta: [
    { name: 'description', content: 'Buy and sell products on Kafinta marketplace' },
    { name: 'viewport', content: 'width=device-width, initial-scale=1' }
  ],
  script: [
    {
      key: 'theme-bootstrap',
      innerHTML: `(function(){try{var saved=localStorage.getItem('kafinta-theme');var theme=saved==='light'||saved==='dark'?saved:(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.classList.toggle('dark',theme==='dark');document.documentElement.style.colorScheme=theme;}catch(e){}})()`
    }
  ]
})

// Initialize auth store on app startup
onMounted(async () => {
  const authStore = useAuthStore()
  await authStore.initialize()
})
</script>