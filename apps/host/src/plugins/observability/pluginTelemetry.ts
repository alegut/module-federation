type PluginEvent =
  | { event: 'plugin_load_started'; pluginId: string }
  | { event: 'plugin_load_success'; pluginId: string; duration: number }
  | { event: 'plugin_load_error'; pluginId: string; error: unknown }

const emit = (payload: PluginEvent): void => {
  // Replace with real telemetry SDK (Datadog, Sentry, etc.)
  console.log('[plugin]', payload)
}

export const logPluginLoadStart = (pluginId: string): void =>
  emit({ event: 'plugin_load_started', pluginId })

export const logPluginLoadSuccess = (pluginId: string, duration: number): void =>
  emit({ event: 'plugin_load_success', pluginId, duration })

export const logPluginLoadError = (pluginId: string, error: unknown): void =>
  emit({ event: 'plugin_load_error', pluginId, error })
