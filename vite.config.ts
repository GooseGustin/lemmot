import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: {
    rollupOptions: {
      output: {
        // Studio chunks get a `studio-` prefix so the service worker can skip them and
        // scripts/check-bundle.mjs can tell if one is loaded up front.
        chunkFileNames: (chunk) => {
          const ids = chunk.moduleIds.map((id) => id.replace(/\\/g, '/')).filter((id) => !id.includes('/node_modules/') && !id.startsWith('\0'));
          const studio = ids.length > 0 && ids.every((id) => id.includes('/src/studio/'));
          return studio ? 'assets/studio-[name]-[hash].js' : 'assets/[name]-[hash].js';
        }
      }
    }
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'Lemmot',
        short_name: 'Lemmot',
        description: 'Hear it. Speak it. Keep it alive. Learn and share the Berom language.',
        theme_color: '#F7F2EA',
        background_color: '#F7F2EA',
        display: 'standalone',
        start_url: '/',
        icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }]
      },
      workbox: {
        // App shell and fonts are precached; lesson audio is cached as it is played
        // or when a unit is downloaded for offline use (see src/lib/offline.ts).
        globPatterns: ['**/*.{js,css,html,svg,woff2,json}'],
        // Learners never open the studio; don't spend their data precaching it.
        globIgnores: ['**/studio-*.js'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.includes('/storage/v1/object/') || url.pathname.startsWith('/content/'),
            handler: 'CacheFirst',
            options: { cacheName: 'lemmot-content', expiration: { maxEntries: 2000 } }
          }
        ]
      }
    })
  ],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts']
  }
});
