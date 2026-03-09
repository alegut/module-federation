import { defineAsyncComponent, h } from 'vue'
import type { Component } from 'vue'
import { loadRemote } from '@module-federation/runtime'

const PluginError: Component = {
  render: () => h('div', { class: 'plugin-error' }, 'Plugin failed to load'),
}

export const loadPlugin = (remote: string, module: string): Component =>
  defineAsyncComponent({
    loader: () =>
      loadRemote<{ default: Component }>(
        `${remote}/${module.replace(/^\.\//, '')}`,
      ).then((m) => {
        if (!m) throw new Error(`Remote module not found: ${remote}/${module}`)
        return m
      }),
    errorComponent: PluginError,
  })
