import type { PluginSlotName } from './slots'
import type { FeatureFlagKey } from '../feature-flags/types'
import { useFeatureFlags } from '../feature-flags/useFeatureFlags'

type PluginDefinition = {
  id: string
  remote: string
  module: string
  slot: PluginSlotName
  flag: FeatureFlagKey
}

export const pluginRegistry: PluginDefinition[] = [
  {
    id: 'notifications-widget',
    remote: 'notifications',
    module: './widget',
    slot: 'header:right',
    flag: 'notifications_widget_enabled',
  },
  {
    id: 'dashboard-summary-sidebar',
    remote: 'dashboard',
    module: './summary-widget',
    slot: 'sidebar:bottom',
    flag: 'dashboard_summary_enabled',
  },
]

const { isEnabled } = useFeatureFlags()

export const getPluginsForSlot = (slot: PluginSlotName): PluginDefinition[] =>
  pluginRegistry.filter((plugin) => plugin.slot === slot && isEnabled(plugin.flag))
