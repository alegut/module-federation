# apps/host

The host application is the shell of the microfrontend platform. It owns the layout, routing, authentication guard, plugin system, and feature flags. All business MFEs are loaded into it as Module Federation remotes.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Applications & Ports](#applications--ports)
3. [Running Locally](#running-locally)
4. [Building for Production](#building-for-production)
5. [Shared State](#shared-state)
6. [Routing & Auth Guard](#routing--auth-guard)
7. [Remote Loader (with Retry)](#remote-loader-with-retry)
8. [Plugin System](#plugin-system)
   - [Plugin Slots](#1-plugin-slots)
   - [Plugin Registry](#2-plugin-registry)
   - [Plugin Loader](#3-plugin-loader)
   - [Feature Flags](#4-feature-flags)
   - [Plugin Observability](#5-plugin-observability)
9. [Plugin Remote Registry](#plugin-remote-registry)
10. [Module Federation Matrix](#module-federation-matrix)
11. [Deployment](#deployment)
    - [Environment Configuration](#environment-configuration)
    - [Versioned CDN Deployment](#versioned-cdn-deployment)
    - [CI/CD Integration](#cicd-integration)
    - [Rolling Back](#rolling-back)
12. [IDE & Browser Setup](#ide--browser-setup)

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                     HOST (port 5000)                │
│                                                     │
│  ┌──────────┐  ┌──────────────────────────────────┐ │
│  │  header  │  │  <PluginSlot name="header:right"> │ │
│  └──────────┘  └──────────────────────────────────┘ │
│                                                     │
│  ┌──────────────────┐  ┌────────────────────────┐   │
│  │  <RouterView />  │  │  sidebar               │   │
│  │                  │  │  <PluginSlot            │   │
│  │  /auth     →  auth-app (5001)    │  │  name="sidebar:bottom"> │   │
│  │  /dashboard → dashboard (5002)   │  └────────────────────────┘   │
│  │  /profile  → profile (5003)      │                             │
│  └──────────────────┘                               │
└─────────────────────────────────────────────────────┘

Static remotes (vite.config.ts):   auth_app, dashboard, profile, ui
Dynamic plugin remotes (runtime):  notifications (+ future plugins)

Shared singletons:  vue, shared (authStore)
```

---

## Applications & Ports

| App | Type | Port | Federation Name | Exposes |
|-----|------|------|-----------------|---------|
| **host** | Shell | 5000 | `host` | — |
| **auth-app** | Core remote | 5001 | `auth_app` | `./auth-app`, `./auth-store` |
| **dashboard-app** | Core remote | 5002 | `dashboard` | `./dashboard-app`, `./summary-widget` |
| **profile-app** | Core remote | 5003 | `profile` | `./profile-app` |
| **ui-library** | Shared UI | 5004 | `ui` | `./Button` |
| **notifications-app** | Plugin remote | 5005 | `notifications` | `./widget` |

---

## Running Locally

### Prerequisites

- Node.js `^20.19.0` or `>=22.12.0`
- npm `>=10`

### Install dependencies

From the monorepo root:

```sh
npm install
```

### Start all apps

Each app must be started separately. **Start in this order** — remotes must be running before the host tries to load them.

**Terminal 1 — UI Library** (required by all remotes)
```sh
npm run dev --workspace=packages/ui-library
# → http://localhost:5004
```

**Terminal 2 — Auth App**
```sh
npm run dev --workspace=apps/auth-app
# → http://localhost:5001
```

**Terminal 3 — Dashboard App**
```sh
npm run dev --workspace=apps/dashboard-app
# → http://localhost:5002
```

**Terminal 4 — Profile App**
```sh
npm run dev --workspace=apps/profile-app
# → http://localhost:5003
```

**Terminal 5 — Notifications App** (plugin remote — optional, can start last)
```sh
npm run dev --workspace=apps/notifications-app
# → http://localhost:5005
```

**Terminal 6 — Host** (start last)
```sh
npm run dev --workspace=apps/host
# → http://localhost:5000
```

### Verify remotes are up

Before opening the host, confirm all manifests are accessible:

```sh
curl http://localhost:5001/mf-manifest.json   # auth-app
curl http://localhost:5002/mf-manifest.json   # dashboard-app
curl http://localhost:5003/mf-manifest.json   # profile-app
curl http://localhost:5004/mf-manifest.json   # ui-library
curl http://localhost:5005/mf-manifest.json   # notifications-app
```

Each should return a JSON manifest. If a remote is down, the host will show a `RemoteUnavailable` fallback (after 3 retries) rather than crashing.

### How to log in

1. Navigate to `http://localhost:5000/auth`
2. Click the **Login** button — sets `authStore.user = { id: 1, name: 'Alex' }`
3. Navigate to `/dashboard` or `/profile`

### Feature flags debug overlay

A fixed overlay in the bottom-right corner shows the current state of all feature flags. To remove it before production, delete the `<!-- DEBUG -->` block in `apps/host/src/App.vue`.

---

## Building for Production

Build each app independently. The output of each remote must be hosted before the host is built, because the host references remote manifests at build time.

```sh
# Build in dependency order
npm run build --workspace=packages/ui-library
npm run build --workspace=apps/auth-app
npm run build --workspace=apps/dashboard-app
npm run build --workspace=apps/profile-app
npm run build --workspace=apps/notifications-app
npm run build --workspace=apps/host
```

Each build outputs to `dist/` inside the respective app directory.

### Type checking

```sh
npm run type-check --workspace=apps/host
```

### Linting

```sh
npm run lint --workspace=apps/host
```

---

## Shared State

Authentication state is shared across all MFEs using a reactive singleton from `packages/shared`.

**`packages/shared/src/auth-store.ts`:**
```ts
export const authStore = reactive({
  user: null as null | { id: number; name: string },
  login()  { this.user = { id: 1, name: 'Alex' } },
  logout() { this.user = null },
})
```

This works because every app declares `shared: { singleton: true }` in its Module Federation config. The MF runtime loads the `shared` package exactly once across the entire federation — all remotes share the same reactive object. Calling `authStore.login()` in auth-app instantly updates the value visible in dashboard-app, profile-app, and the host router guard.

**Apps that consume `authStore`:** host (router guard), auth-app, dashboard-app.

**Apps that don't need it:** ui-library, notifications-app.

---

## Routing & Auth Guard

**`apps/host/src/router/index.ts`**

| Path | Remote | Requires Auth |
|------|--------|:---:|
| `/auth` | `auth_app/auth-app` | No |
| `/dashboard` | `dashboard/dashboard-app` | Yes |
| `/profile` | `profile/profile-app` | Yes |

The auth guard runs before every navigation:

```ts
router.beforeEach((to) => {
  if (to.meta.requiresAuth && !authStore.user) {
    return '/auth'
  }
})
```

`authStore` is imported directly from `auth_app/auth-store` — the same singleton instance that auth-app writes to on login.

---

## Remote Loader (with Retry)

**`apps/host/module-federation/loadRemote.ts`**

All core route components are wrapped in a loader that retries on failure:

```
3 attempts × 1 000 ms delay → falls back to <RemoteUnavailable />
```

This makes the host resilient to transient network errors or slow remote startup during development. The `RemoteUnavailable` component (`src/components/RemoteUnavailable.vue`) displays a user-friendly message and a refresh suggestion instead of a blank page or JS error.

---

## Plugin System

The host has a built-in extension mechanism that loads UI components from remote MFEs into named layout positions — without modifying host code.

### Pipeline

```
pluginRegistry
      ↓  filter by slot name
      ↓  filter by feature flag (disabled → skipped entirely, no loadRemote call)
      ↓  loadPlugin(id, remote, module)  →  defineAsyncComponent + loadRemote
      ↓  telemetry: started / success / error
      ↓  <PluginSlot> renders <component :is="..." />
```

### File structure

```
apps/host/src/
 ├── plugins/
 │    ├── slots.ts                     ← allowed slot names
 │    ├── registry.ts                  ← plugin definitions + flag filtering
 │    ├── loadPlugin.ts                ← async component loader with telemetry
 │    ├── PluginSlot.vue               ← layout mount-point component
 │    └── observability/
 │         └── pluginTelemetry.ts      ← load event logging
 │
 └── feature-flags/
      ├── types.ts                     ← FeatureFlagKey, FeatureFlagsMap
      ├── flags.ts                     ← flag values
      └── useFeatureFlags.ts           ← composable API
```

---

### 1. Plugin Slots

A slot is a named position in the layout where plugins can be rendered.

**`plugins/slots.ts`:**

```ts
export const pluginSlots = ['header:right', 'sidebar:bottom'] as const
export type PluginSlotName = (typeof pluginSlots)[number]
```

**Current slot locations:**

| Slot | Location in layout |
|------|--------------------|
| `header:right` | Right side of the top header bar |
| `sidebar:bottom` | Bottom of the left sidebar |

**Usage in templates:**

```vue
<PluginSlot name="header:right" />
<PluginSlot name="sidebar:bottom" />
```

**To add a new slot:**
1. Add the name to the `pluginSlots` array in `slots.ts`
2. Place `<PluginSlot name="your:slot" />` in the layout

---

### 2. Plugin Registry

The registry maps a plugin to its remote, module, slot, and controlling feature flag.

**`plugins/registry.ts`:**

```ts
type PluginDefinition = {
  id: string           // unique identifier used in telemetry
  remote: string       // MF remote name (must exist in plugin-remotes.json)
  module: string       // module path exposed by the remote
  slot: PluginSlotName // which slot to render into
  flag: FeatureFlagKey // feature flag that controls loading
}
```

**Registered plugins:**

```ts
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
```

`getPluginsForSlot(slot)` returns only plugins whose slot matches **and** whose flag is enabled. Disabled plugins are excluded before `loadRemote` is ever called.

**To add a plugin:** append an entry to `pluginRegistry`. Nothing else needs to change.

---

### 3. Plugin Loader

`loadPlugin` wraps `loadRemote` from `@module-federation/runtime` in `defineAsyncComponent`. The component is fetched lazily on the first render of its `<PluginSlot>`.

On load failure, renders a fallback:

```html
<div class="plugin-error">Plugin failed to load</div>
```

`loadPlugin` is called automatically by `PluginSlot.vue` — no direct usage needed.

---

### 4. Feature Flags

Flags control whether a plugin is loaded. A plugin with a disabled flag is fully skipped — no network request, no render.

**Adding a flag:**

`feature-flags/types.ts`
```ts
export type FeatureFlagKey =
  | 'notifications_widget_enabled'
  | 'dashboard_summary_enabled'
  | 'profile_actions_enabled'
  | 'analytics_widget_enabled'  // ← add new flags here
```

`feature-flags/flags.ts`
```ts
export const flags: FeatureFlagsMap = {
  notifications_widget_enabled: true,
  dashboard_summary_enabled: true,
  profile_actions_enabled: false,   // disabled — plugin not loaded
}
```

**Using flags in code:**

```ts
import { useFeatureFlags } from '@/feature-flags/useFeatureFlags'

const { isEnabled, getAllFlags } = useFeatureFlags()

isEnabled('notifications_widget_enabled') // → true | false
getAllFlags() // → { notifications_widget_enabled: true, ... }
```

**Runtime flag management:** The current implementation reads from a static `flags.ts`. To enable server-driven flags (LaunchDarkly, Unleash, etc.) — replace the contents of `flags.ts` with a fetch call. The `useFeatureFlags` API and the registry integration stay unchanged.

---

### 5. Plugin Observability

Every plugin load emits structured events via `pluginTelemetry.ts`.

| Event | When | Extra fields |
|-------|------|--------------|
| `plugin_load_started` | before `loadRemote` | — |
| `plugin_load_success` | after successful load | `duration` (ms) |
| `plugin_load_error` | on any failure | `error` |

**Example console output:**

```
[plugin] { event: 'plugin_load_started', pluginId: 'notifications-widget' }
[plugin] { event: 'plugin_load_success', pluginId: 'notifications-widget', duration: 42 }
[plugin] { event: 'plugin_load_started', pluginId: 'dashboard-summary-sidebar' }
[plugin] { event: 'plugin_load_error', pluginId: 'dashboard-summary-sidebar', error: Error: ... }
```

**Connecting a real SDK** — replace only the `emit` function body in `pluginTelemetry.ts`:

```ts
const emit = (payload: PluginEvent): void => {
  // before:  console.log('[plugin]', payload)
  // after:
  datadogRum.addAction(payload.event, payload)
  // or:
  Sentry.addBreadcrumb({ message: payload.event, data: payload })
}
```

---

## Plugin Remote Registry

Plugin remotes are registered at runtime — separate from the static remotes baked into `vite.config.ts`.

### Two layers of remotes

```
host
 ├── static remotes (vite.config.ts → resolveRemotes)
 │       auth_app, dashboard, profile, ui
 │       Resolved by Vite at build time (types, shared deps, chunk hashes).
 │       Changing them requires rebuilding the host.
 │       Used for core MFEs that are always present.
 │
 └── dynamic plugin remotes (runtime → plugin-remotes.json)
         notifications, and any future plugins
         Registered via registerRemotes() before createApp().
         Changing them requires only updating a JSON file on a CDN.
         Used for optional extensions that can be added or removed independently.
```

### File structure

```
apps/host/
 ├── public/registry/
 │    └── plugin-remotes.json          ← served as a static file, deployed separately
 │
 └── src/module-federation/runtime/
      └── loadPluginRemotes.ts         ← fetch → registerRemotes()
```

### Per-environment setup

Create separate registry files per environment:

```
apps/host/public/registry/
 ├── plugin-remotes.dev.json
 ├── plugin-remotes.staging.json
 └── plugin-remotes.prod.json
```

**plugin-remotes.dev.json**
```json
{
  "notifications": "http://localhost:5005/mf-manifest.json"
}
```

**plugin-remotes.staging.json**
```json
{
  "notifications": "https://notifications.staging.example.com/latest/mf-manifest.json"
}
```

**plugin-remotes.prod.json**
```json
{
  "notifications": "https://notifications.example.com/latest/mf-manifest.json"
}
```

In CI, copy the right file to `plugin-remotes.json` before deploy (see [CI/CD Integration](#cicd-integration)).

### Adding a new plugin MFE (zero host redeploy)

1. **Deploy the new MFE** to its server, e.g. `https://analytics.example.com/latest/mf-manifest.json`

2. **Add it to the plugin registry file:**
```json
// plugin-remotes.prod.json
{
  "notifications": "https://notifications.example.com/latest/mf-manifest.json",
  "analytics": "https://analytics.example.com/latest/mf-manifest.json"
}
```

3. **Register it in the host plugin registry** (`apps/host/src/plugins/registry.ts`):
```ts
{
  id: 'analytics-widget',
  remote: 'analytics',
  module: './widget',
  slot: 'dashboard:top',
  flag: 'analytics_widget_enabled',
}
```

4. **Add a feature flag** (`feature-flags/types.ts` + `feature-flags/flags.ts`):
```ts
// types.ts
| 'analytics_widget_enabled'

// flags.ts
analytics_widget_enabled: true,
```

The host is **not rebuilt**. Only `plugin-remotes.json` and `registry.ts` + `flags.ts` change — and the latter two require a host rebuild only if flag management is static.

---

## Module Federation Matrix

| Remote | Static / Dynamic | Exposes | Consumed by |
|--------|:---:|---------|-------------|
| `auth_app` | static | `./auth-app`, `./auth-store` | host router, host auth guard |
| `dashboard` | static | `./dashboard-app`, `./summary-widget` | host router (`/dashboard`), plugin registry (`sidebar:bottom`) |
| `profile` | static | `./profile-app` | host router (`/profile`) |
| `ui` | static | `./Button` | auth-app, dashboard-app, profile-app |
| `notifications` | dynamic plugin | `./widget` | plugin registry (`header:right`) |

**Shared singletons across all apps:** `vue`, `shared` (authStore)

---

## Deployment

### Environment Configuration

Static remotes are resolved per environment via `MF_ENV`:

```sh
MF_ENV=staging npm run build --workspace=apps/host
MF_ENV=prod    npm run build --workspace=apps/host
```

Environments are defined in `apps/host/module-federation/remotes.ts`:

| Env | Pattern |
|-----|---------|
| `dev` | `http://localhost:{port}/mf-manifest.json` |
| `staging` | `https://{name}.staging.example.com/latest/mf-manifest.json` |
| `prod` | `https://{name}.example.com/latest/mf-manifest.json` |

### Versioned CDN Deployment

Each MFE is deployed to a versioned CDN path:

```
https://auth.example.com/1.4.2/mf-manifest.json
https://auth.example.com/1.5.0/mf-manifest.json
```

The `latest` symlink/redirect on the CDN always points to the current stable version:

```
https://auth.example.com/latest/  →  1.5.0/
```

**Host always requests `/latest/`** — it never knows the concrete version number. Rolling back a broken deploy = updating the CDN alias, zero host redeploy needed.

### CI/CD Integration

#### Build order

Remotes must be built and deployed before the host, because the host references their manifests.

```
1. ui-library  →  deploy to CDN
2. auth-app    →  deploy to CDN
3. dashboard   →  deploy to CDN
4. profile     →  deploy to CDN
5. notifications → deploy to CDN
6. host        →  build with MF_ENV=prod → deploy
```

#### Set plugin registry per environment

**GitHub Actions**
```yaml
- name: Set plugin registry
  run: |
    cp apps/host/public/registry/plugin-remotes.${{ env.DEPLOY_ENV }}.json \
       apps/host/public/registry/plugin-remotes.json

- name: Build host
  run: npm run build --workspace=apps/host
  env:
    MF_ENV: ${{ env.DEPLOY_ENV }}
```

**GitLab CI**
```yaml
build-host:
  script:
    - cp apps/host/public/registry/plugin-remotes.${CI_ENVIRONMENT_NAME}.json
         apps/host/public/registry/plugin-remotes.json
    - MF_ENV=${CI_ENVIRONMENT_NAME} npm run build --workspace=apps/host
```

**Bash script**
```bash
#!/bin/bash
# scripts/deploy.sh
ENV=${1:-dev}  # dev | staging | prod

cp apps/host/public/registry/plugin-remotes.${ENV}.json \
   apps/host/public/registry/plugin-remotes.json

MF_ENV=${ENV} npm run build --workspace=apps/host

echo "Host built for: $ENV"
```

```sh
./scripts/deploy.sh staging
./scripts/deploy.sh prod
```

### Rolling Back

**Roll back a core MFE** (e.g. dashboard broke in v1.5.0):

```
CDN: update the `latest` symlink for dashboard
     from  1.5.0/  →  to  1.4.2/

No code change. No host redeploy.
```

**Roll back a plugin — Option A: feature flag (instant, no deploy):**
```ts
// flags.ts
notifications_widget_enabled: false,
```
Rebuild and deploy the host. The plugin stops rendering; the remote stays registered.

**Roll back a plugin — Option B: remove from registry (clean):**
```json
// plugin-remotes.prod.json — remove the entry
{
  // "notifications" removed
}
```
Update the file on the CDN. On next page load the plugin is not registered and not loaded at all.

---

## IDE & Browser Setup

### IDE

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (disable Vetur if installed).

### Browser

- Chromium (Chrome, Edge, Brave):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Enable Custom Object Formatters](http://bit.ly/object-formatters) in DevTools settings
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Enable Custom Object Formatters](https://fxdx.dev/firefox-devtools-custom-object-formatters/)
