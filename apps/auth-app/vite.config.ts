import { defineConfig, type PluginOption } from 'vite'
import vue from '@vitejs/plugin-vue'
import { federation } from '@module-federation/vite'

export default defineConfig({
  plugins: [
    vue(),
    federation({
      name: 'auth_app',
      filename: 'remoteEntry.js',
      manifest: true,
      dts: false,
      exposes: {
        './auth-app': './src/App.vue',
        './auth-store': './src/auth-store.ts',
      },
      shared: {
        vue: { singleton: true },
        shared: { singleton: true },
      },
    }),
  ],

  build: {
    target: 'chrome89',
  },

  server: {
    port: 5001,
    origin: 'http://localhost:5001',
    cors: true,
    hmr: {
      host: 'localhost',
      port: 5001,
    },
  },
})
