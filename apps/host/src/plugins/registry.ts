import type { PluginSlotName } from './slots'

type PluginDefinition = {
  id: string
  remote: string
  module: string
  slot: PluginSlotName
}

export const pluginRegistry: PluginDefinition[] = [
  {
    id: 'notifications-widget',
    remote: 'notifications',
    module: './widget',
    slot: 'header:right',
  },
  {
    id: 'dashboard-summary',
    remote: 'dashboard',
    module: './summary-widget',
    slot: 'dashboard:top',
  },
]

export const getPluginsForSlot = (slot: PluginSlotName): PluginDefinition[] =>
  pluginRegistry.filter((plugin) => plugin.slot === slot)
