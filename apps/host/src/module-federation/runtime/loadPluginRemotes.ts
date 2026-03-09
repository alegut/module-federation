import { registerRemotes } from '@module-federation/runtime'

// WHY two layers of remotes?
//
// Static remotes (vite.config.ts → resolveRemotes):
//   auth_app, dashboard, profile, ui
//   These are core MFEs that are always required for the app to function.
//   They are bundled into the host's build graph so Vite can resolve their
//   type declarations, shared dependencies and chunk hashes at build time.
//   Changing them requires a host redeploy — which is acceptable because
//   they represent stable, first-party contracts.
//
// Dynamic plugin remotes (this file → plugin-remotes.json):
//   notifications, and any future plugin MFEs.
//   Plugins are optional extensions registered at runtime via registerRemotes().
//   Adding or removing a plugin only requires updating plugin-remotes.json
//   on a CDN or static file server — zero host redeploy needed.
//   This is the extension point for third-party or independently-deployed features.

type PluginRemotesJson = Record<string, string>

const fetchPluginRemotes = async (): Promise<PluginRemotesJson> => {
  const response = await fetch('/registry/plugin-remotes.json')
  if (!response.ok) throw new Error(`[mf] failed to fetch plugin registry: ${response.status}`)
  return response.json() as Promise<PluginRemotesJson>
}

export const loadPluginRemotes = async (): Promise<void> => {
  const registry = await fetchPluginRemotes()

  const remotes = Object.entries(registry).map(([name, entry]) => ({ name, entry }))

  registerRemotes(remotes)

  console.log('[mf:plugins] registered dynamic remotes:', remotes)
}
