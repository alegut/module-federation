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

const registry: Record<string, RemotesRegistry> = {
  dev: {
    auth_app: remote('auth_app', 'http://localhost:5001/mf-manifest.json'),
    dashboard: remote('dashboard', 'http://localhost:5002/mf-manifest.json'),
    profile: remote('profile', 'http://localhost:5003/mf-manifest.json'),
    ui: remote('ui', 'http://localhost:5004/mf-manifest.json'),
  },
  staging: {
    auth_app: remote('auth_app', 'https://auth.staging.example.com/mf-manifest.json'),
    dashboard: remote('dashboard', 'https://dashboard.staging.example.com/mf-manifest.json'),
    profile: remote('profile', 'https://profile.staging.example.com/mf-manifest.json'),
    ui: remote('ui', 'https://ui.staging.example.com/mf-manifest.json'),
  },
  prod: {
    auth_app: remote('auth_app', 'https://auth.example.com/mf-manifest.json'),
    dashboard: remote('dashboard', 'https://dashboard.example.com/mf-manifest.json'),
    profile: remote('profile', 'https://profile.example.com/mf-manifest.json'),
    ui: remote('ui', 'https://ui.example.com/mf-manifest.json'),
  },
}

export const resolveRemotes = (env = 'dev'): RemotesRegistry =>
  registry[env] ?? registry.dev
