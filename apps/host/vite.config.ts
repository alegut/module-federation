import { fileURLToPath, URL } from 'node:url'
import { defineConfig, type PluginOption } from 'vite'
import vue from '@vitejs/plugin-vue'
import { federation } from '@module-federation/vite'
import { resolveRemotes } from './module-federation/remotes'

export default defineConfig({
  plugins: [
    vue(),
    federation({
      name: 'host',
      dts: false,
      remotes: resolveRemotes(process.env.MF_ENV),
      filename: 'remoteEntry.js',
      shared: {
        vue: { singleton: true },
        shared: { singleton: true },
      },
      hostInitInjectLocation: 'html',
      bundleAllCSS: false,
      moduleParseTimeout: 10,
      moduleParseIdleTimeout: 10,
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
    origin: 'http://localhost:5000',
  },
})
