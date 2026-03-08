export const pluginSlots = [
  'header:right',
  'sidebar:bottom',
  'dashboard:top',
  'profile:actions',
] as const

export type PluginSlotName = (typeof pluginSlots)[number]
