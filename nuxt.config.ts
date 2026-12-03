import { defineNuxtConfig } from 'nuxt/config';

export default defineNuxtConfig({
  modules:['@nuxtjs/tailwindcss', '@pinia/nuxt', '@nuxt/image'],

  // Server configuration
  devServer: {
    port: 3000,
    host: 'localhost'
  },

  plugins: [
    '~/plugins/toastify.ts',
  ],

  // Global CSS imports
  css: [
    'vue3-toastify/dist/index.css',
    '~/assets/css/main.css'

  ],

  // Add Font Awesome for OAuth icons
  app: {
    head: {
      link: [
        {
          rel: 'stylesheet',
          href: 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap'
        }
      ]
    }
  },

  image: {
    domains: ['127.0.0.1', 'localhost'],
    presets: {
      default: {
        modifiers: {
          format: 'webp',
          quality: 80
        }
      }
    }
  },

  vite: {
    server: {
      proxy: {
        '/api': {
          target: 'https://backend-le89.onrender.com',
          changeOrigin: true,
          secure: false,
          ws: true,
          rewrite: (path: string) => path
        },
        '/sanctum': {
          target: 'https://backend-le89.onrender.com/sanctum',
          changeOrigin: true,
          secure: false,
          ws: true,
          rewrite: (path: string) => path
        },
        '/storage': {
          target: 'https://backend-le89.onrender.com/storage',
          changeOrigin: true,
          secure: false,
          rewrite: (path: string) => path
        }
      }
    }
  },

  runtimeConfig: {
    public: {
      // Keep base_url for any other API configuration needs
      base_url: 'https://backend-le89.onrender.com'
    },
  },

  compatibilityDate: '2026-11-20',
}as any)