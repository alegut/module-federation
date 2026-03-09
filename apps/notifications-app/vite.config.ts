import { fileURLToPath, URL } from 'node:url'
import { defineConfig, type PluginOption } from 'vite'
import vue from '@vitejs/plugin-vue'
import { federation } from '@module-federation/vite'

export default defineConfig({
  plugins: [
    vue(),
    federation({
      name: 'notifications',
      filename: 'remoteEntry.js',
      manifest: true,
      dts: false,
      exposes: {
        './widget': './src/widget/widget.vue',
      },
      shared: {
        vue: { singleton: true },
        shared: { singleton: true },
      },
    }) as unknown as PluginOption,
  ],

  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },

  build: {
    target: 'chrome89',
  },

  server: {
    port: 5005,
    origin: 'http://localhost:5005',
  },
})
