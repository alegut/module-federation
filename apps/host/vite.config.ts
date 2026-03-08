import { fileURLToPath, URL } from 'node:url'
import { defineConfig, type Plugin, type PluginOption } from 'vite'
import vue from '@vitejs/plugin-vue'
import { federation } from '@module-federation/vite'

export default defineConfig({
  plugins: [
    vue(),
    federation({
      name: 'host',
      dts: false,
      remotes: {
        auth_app: {
          type: 'module',
          name: 'auth_app',
          entry: 'http://localhost:5001/remoteEntry.js',
          entryGlobalName: 'auth_app',
          shareScope: 'default',
        },
        dashboard: {
          type: 'module',
          name: 'dashboard',
          entry: 'http://localhost:5002/remoteEntry.js',
          entryGlobalName: 'dashboard',
          shareScope: 'default',
        },
        profile: {
          type: 'module',
          name: 'profile',
          entry: 'http://localhost:5003/remoteEntry.js',
          entryGlobalName: 'profile',
          shareScope: 'default',
        },
      },
      filename: 'remoteEntry.js',
      shared: ['vue'],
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
