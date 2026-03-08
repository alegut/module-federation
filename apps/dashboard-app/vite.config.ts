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
      },
      remotes: {
        auth_app: {
          type: 'module',
          name: 'auth_app',
          entry: 'http://localhost:5001/remoteEntry.js',
          entryGlobalName: 'auth_app',
          shareScope: 'default',
        },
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
    origin: 'http://localhost:5002',
  },
})
