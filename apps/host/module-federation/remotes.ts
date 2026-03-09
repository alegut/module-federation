type RemoteConfig = {
  type: 'module'
  name: string
  entry: string
  entryGlobalName: string
  shareScope: 'default'
}

type RemotesRegistry = Record<string, RemoteConfig>

const remote = (name: string, entry: string): RemoteConfig => ({
  type: 'module',
  name,
  entry,
  entryGlobalName: name,
  shareScope: 'default',
})

// Each remote is deployed to a versioned directory on the CDN:
//   https://auth.example.com/1.4.2/mf-manifest.json
//   https://auth.example.com/1.5.0/mf-manifest.json
//
// The `latest` alias is a CDN-level pointer (symlink / redirect rule)
// that always resolves to the most recently promoted stable version.
// This decouples the host from knowing concrete version numbers —
// host always requests `latest`, and the CDN decides what that means.
// Rolling back a broken deploy = updating the CDN alias, zero host redeploy.
//
// Dev uses localhost directly — no versioning needed in local development.

const registry: Record<string, RemotesRegistry> = {
  dev: {
    auth_app:      remote('auth_app',      'http://localhost:5001/mf-manifest.json'),
    dashboard:     remote('dashboard',     'http://localhost:5002/mf-manifest.json'),
    profile:       remote('profile',       'http://localhost:5003/mf-manifest.json'),
    ui:            remote('ui',            'http://localhost:5004/mf-manifest.json'),
    notifications: remote('notifications', 'http://localhost:5005/mf-manifest.json'),
  },
  staging: {
    auth_app:      remote('auth_app',      'https://auth.staging.example.com/latest/mf-manifest.json'),
    dashboard:     remote('dashboard',     'https://dashboard.staging.example.com/latest/mf-manifest.json'),
    profile:       remote('profile',       'https://profile.staging.example.com/latest/mf-manifest.json'),
    ui:            remote('ui',            'https://ui.staging.example.com/latest/mf-manifest.json'),
    notifications: remote('notifications', 'https://notifications.staging.example.com/latest/mf-manifest.json'),
  },
  prod: {
    auth_app:      remote('auth_app',      'https://auth.example.com/latest/mf-manifest.json'),
    dashboard:     remote('dashboard',     'https://dashboard.example.com/latest/mf-manifest.json'),
    profile:       remote('profile',       'https://profile.example.com/latest/mf-manifest.json'),
    ui:            remote('ui',            'https://ui.example.com/latest/mf-manifest.json'),
    notifications: remote('notifications', 'https://notifications.example.com/latest/mf-manifest.json'),
  },
}

export const resolveRemotes = (env = 'dev'): RemotesRegistry =>
  registry[env] ?? registry.dev
