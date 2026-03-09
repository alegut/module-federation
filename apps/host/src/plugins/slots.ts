export const pluginSlots = ['header:right', 'sidebar:bottom'] as const

export type PluginSlotName = (typeof pluginSlots)[number]
