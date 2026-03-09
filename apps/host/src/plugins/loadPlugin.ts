import { defineAsyncComponent, h } from 'vue'
import type { Component } from 'vue'
import { loadRemote } from '@module-federation/runtime'
import {
  logPluginLoadStart,
  logPluginLoadSuccess,
  logPluginLoadError,
} from './observability/pluginTelemetry'

const PluginError: Component = {
  render: () => h('div', { class: 'plugin-error' }, 'Plugin failed to load'),
}

export const loadPlugin = (pluginId: string, remote: string, module: string): Component =>
  defineAsyncComponent({
    loader: async () => {
      logPluginLoadStart(pluginId)
      const start = performance.now()

      try {
        const m = await loadRemote<{ default: Component }>(
          `${remote}/${module.replace(/^\.\//, '')}`,
        )
        if (!m) throw new Error(`Remote module not found: ${remote}/${module}`)
        logPluginLoadSuccess(pluginId, Math.round(performance.now() - start))
        return m
      } catch (error) {
        logPluginLoadError(pluginId, error)
        throw error
      }
    },
    errorComponent: PluginError,
  })
