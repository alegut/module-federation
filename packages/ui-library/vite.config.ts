import { defineConfig, type PluginOption } from 'vite'
import vue from '@vitejs/plugin-vue'
import { federation } from '@module-federation/vite'

export default defineConfig({
  plugins: [
    vue(),
    federation({
      name: 'ui',
      filename: 'remoteEntry.js',
      manifest: true,
      dts: false,
      exposes: {
        './Button': './src/components/Button.vue',
      },
      shared: {
        vue: { singleton: true },
      },
    }) as unknown as PluginOption,
  ],

  build: {
    target: 'chrome89',
  },

  server: {
    port: 5004,
    origin: 'http://localhost:5004',
    cors: true,
  },
})
