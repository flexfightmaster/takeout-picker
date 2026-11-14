import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Served from https://flexfightmaster.github.io/takeout-picker/ on GitHub Pages,
// so every asset URL has to start with /takeout-picker/.
export default defineConfig({
  base: '/takeout-picker/',
  define: {
    __BUILD_TIME__: JSON.stringify(new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC'),
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'Takeout Picker',
        short_name: 'Takeout',
        description: 'Rolls a weighted d20 of cuisines so nobody has to decide dinner.',
        theme_color: '#e63946',
        background_color: '#1d1d1f',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/takeout-picker/',
        scope: '/takeout-picker/',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
