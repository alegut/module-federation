import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { federation } from '@module-federation/vite'

export default defineConfig({
  plugins: [
    vue(),
    federation({
      name: 'frofile',
      filename: 'remoteEntry.js',
      dts: false,
      exposes: {
        './profile-app': './src/App.vue',
      },

      shared: ['vue'],
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5002,
    origin: 'http://localhost:5003',
  },
})
