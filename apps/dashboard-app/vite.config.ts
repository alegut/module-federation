import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { federation } from '@module-federation/vite'

export default defineConfig({
  plugins: [
    vue(),
    federation({
      name: 'dashboard',
      filename: 'remoteEntry.js',
      manifest: true,
      dts: false,
      exposes: {
        './dashboard-app': './src/App.vue',
        './summary-widget': './src/widgets/summary-widget.vue',
      },
      shared: {
        vue: { singleton: true },
        shared: { singleton: true },
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5002,
    origin: 'http://localhost:5002',
  },
})
