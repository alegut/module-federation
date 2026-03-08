# Vue Microfrontends

A production-ready microfrontend monorepo built with **Vue 3**, **Vite**, and **@module-federation/vite**.

---

## Table of Contents

- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Local Development](#local-development)
- [Shared Packages](#shared-packages)
- [Adding a New Remote](#adding-a-new-remote)
- [Versioned Deployment](#versioned-deployment)
- [Environment Variables](#environment-variables)
- [Troubleshooting](#troubleshooting)

---

## Architecture

```
┌─────────────────────────────────────────────────┐
│                  host (shell)                   │
│  port 5000                                      │
│                                                 │
│  ┌─────────┐  ┌───────────┐  ┌───────────────┐ │
│  │ router  │  │  remotes  │  │  auth guard   │ │
│  │         │  │  registry │  │               │ │
│  └────┬────┘  └─────┬─────┘  └───────────────┘ │
└───────┼─────────────┼───────────────────────────┘
        │             │ resolves at runtime
        ▼             ▼
┌──────────────────────────────────────────────────────┐
│                   Remote Apps                        │
│                                                      │
│  auth-app :5001    dashboard-app :5002               │
│  profile-app :5003  ui-library :5004                 │
└──────────────────────────────────────────────────────┘
        │
        ▼
┌──────────────────────┐
│   packages/          │
│   shared  ← singleton state (authStore)              │
│   ui-library ← federated UI components               │
└──────────────────────┘
```

### Core principles

| Rule | Rationale |
|------|-----------|
| **Host is the only orchestrator** | All remotes are declared in one place — `apps/host/module-federation/remotes.ts` |
| **No remote-to-remote federation** | Remotes don't reference each other — no coupling, independent deploys |
| **Router and auth guard live in host** | Navigation and access control belong to the shell |
| **Shared state via singleton packages** | `packages/shared` is listed with `singleton: true` — one reactive instance across the federation |
| **UI components via federated remote** | `packages/ui-library` is a standalone MF remote, not a build-time dependency |

---

## Project Structure

```
vue-microfrontends/
├── apps/
│   ├── host/                        # Shell — router, auth guard, remote registry
│   │   ├── module-federation/
│   │   │   ├── remotes.ts           # Single source of truth for all remote URLs
│   │   │   └── loadRemote.ts        # Retry logic + fallback component
│   │   └── src/
│   │       ├── router/index.ts      # Vue Router with auth guard
│   │       └── components/
│   │           └── RemoteUnavailable.vue
│   │
│   ├── auth-app/                    # Authentication domain (port 5001)
│   ├── dashboard-app/               # Dashboard domain (port 5002)
│   └── profile-app/                 # Profile domain (port 5003)
│
└── packages/
    ├── shared/                      # Cross-cutting reactive state
    │   └── src/
    │       ├── auth-store.ts        # Shared auth state (singleton)
    │       └── index.ts
    └── ui-library/                  # Federated UI component library (port 5004)
        └── src/
            └── components/
                └── Button.vue
```

---

## Prerequisites

- **Node.js** >= 20
- **npm** >= 10 (workspaces support)

```bash
node -v  # >= 20
npm -v   # >= 10
```

---

## Local Development

### 1. Install dependencies

```bash
npm install
```

### 2. Start remotes first, then host

Remotes must be running before host loads them. Start each in a separate terminal:

```bash
# Terminal 1 — UI Library (must start first, used by other remotes)
npm run dev --workspace=packages/ui-library     # http://localhost:5004

# Terminal 2 — Auth App
npm run dev --workspace=apps/auth-app           # http://localhost:5001

# Terminal 3 — Dashboard App
npm run dev --workspace=apps/dashboard-app      # http://localhost:5002

# Terminal 4 — Profile App
npm run dev --workspace=apps/profile-app        # http://localhost:5003

# Terminal 5 — Host (start last)
npm run dev --workspace=apps/host               # http://localhost:5000
```

### 3. Open the app

```
http://localhost:5000
```

### Verify remotes are serving federation manifests

Each remote exposes an `mf-manifest.json` that the host consumes at runtime:

```bash
curl http://localhost:5001/mf-manifest.json   # auth-app
curl http://localhost:5002/mf-manifest.json   # dashboard-app
curl http://localhost:5003/mf-manifest.json   # profile-app
curl http://localhost:5004/mf-manifest.json   # ui-library
```

Expected response shape:

```json
{
  "id": "auth_app",
  "name": "auth_app",
  "exposes": { ... },
  "shared": { ... }
}
```

### Available scripts per workspace

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Type-check + build |
| `npm run type-check` | Run `vue-tsc` |
| `npm run lint` | Run oxlint + eslint with autofix |
| `npm run format` | Run Prettier |

---

## Shared Packages

### `packages/shared` — Singleton State

Contains reactive state that needs to be shared across multiple remotes without remote-to-remote coupling.

```
packages/shared/src/
├── auth-store.ts    # authStore reactive object
└── index.ts         # public exports
```

**How it works:** Both `auth-app` and `dashboard-app` declare `shared` in their federation config with `singleton: true`. The MF runtime loads the module exactly once — all remotes reference the same reactive object.

```typescript
// vite.config.ts (auth-app and dashboard-app)
shared: {
  vue: { singleton: true },
  shared: { singleton: true },  // ← guarantees one instance
}
```

**Adding new shared state:**

1. Create a file in `packages/shared/src/`
2. Export it from `packages/shared/src/index.ts`
3. Import in the consuming remote: `import { myStore } from 'shared'`
4. Ensure the consuming remote lists `shared: { singleton: true }` in its federation config

### `packages/ui-library` — Federated Component Library

A standalone Vite app that exposes components via Module Federation. It runs as its own server (port 5004) and is loaded at runtime — not bundled into consumers.

**Exposed components:**

| Export | Path |
|--------|------|
| `Button` | `ui/Button` |

**Usage in a remote app:**

```vue
<script setup lang="ts">
import Button from 'ui/Button'
</script>
```

> `ui` is the federation name defined in `packages/ui-library/vite.config.ts`.
> The remote must be registered in host's registry, but consuming remotes do **not** declare it in their own `remotes` — access goes through the host's federation runtime.

---

## Adding a New Remote

### Step 1 — Create the app

Scaffold a new Vite + Vue app:

```bash
npm create vue@latest apps/payments-app
```

### Step 2 — Add federation config

`apps/payments-app/vite.config.ts`:

```typescript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { federation } from '@module-federation/vite'

export default defineConfig({
  plugins: [
    vue(),
    federation({
      name: 'payments',
      filename: 'remoteEntry.js',
      manifest: true,
      dts: false,
      exposes: {
        './payments-app': './src/App.vue',
      },
      shared: ['vue'],
    }),
  ],
  server: {
    port: 5005,
    origin: 'http://localhost:5005',
  },
})
```

**Rules:**
- `name` must be unique across all remotes
- `manifest: true` is required — host consumes `mf-manifest.json`
- No `remotes` field — remotes never reference each other
- Pick the next available port

### Step 3 — Register in host registry

`apps/host/module-federation/remotes.ts`:

```typescript
const registry: Record<string, RemotesRegistry> = {
  dev: {
    // ... existing remotes
    payments: remote('payments', 'http://localhost:5005/mf-manifest.json'),
  },
  staging: {
    // ... existing remotes
    payments: remote('payments', 'https://payments.staging.example.com/latest/mf-manifest.json'),
  },
  prod: {
    // ... existing remotes
    payments: remote('payments', 'https://payments.example.com/latest/mf-manifest.json'),
  },
}
```

### Step 4 — Add a route in host router

`apps/host/src/router/index.ts`:

```typescript
import { loadRemoteComponent } from '../../module-federation/loadRemote'

{
  path: '/payments',
  component: loadRemoteComponent(() => import('payments/payments-app')),
  meta: { requiresAuth: true },
},
```

### Step 5 — Add TypeScript declaration

`apps/host/remote.d.ts`:

```typescript
declare module 'payments/payments-app'
```

### Step 6 — Add to workspace

`package.json` at root already includes `"apps/*"` — no changes needed if the app is under `apps/`.

---

## Versioned Deployment

### Why versioning

Every deploy writes to an immutable versioned directory on the CDN. The `latest` alias is a CDN-level pointer to the current stable version.

```
https://auth.example.com/
  1.3.0/   remoteEntry.js, mf-manifest.json, chunks/...
  1.4.0/   ...
  1.4.1/   ...  ← newly deployed
  latest/  →  redirects to 1.4.1/
```

**Benefits:**

- **Zero-downtime rollback** — point `latest` back to `1.4.0`, no host redeploy
- **Independent deploys** — each remote deploys on its own schedule
- **Host is version-agnostic** — always requests `latest`, CDN decides what that means
- **Audit trail** — every version is preserved and can be inspected

### CI/CD pipeline

```bash
#!/bin/bash
set -e

VERSION=$(node -p "require('./package.json').version")
REMOTE_NAME="auth"
BUCKET="s3://cdn-bucket/${REMOTE_NAME}"

# Build
npm run build

# Upload versioned artifacts (immutable, long cache TTL)
aws s3 sync dist/ "${BUCKET}/${VERSION}/" \
  --cache-control "public, max-age=31536000, immutable"

# Promote latest alias (short TTL so host picks up quickly)
aws s3 sync "${BUCKET}/${VERSION}/" "${BUCKET}/latest/" \
  --cache-control "public, max-age=60"

echo "Deployed ${REMOTE_NAME}@${VERSION} → latest"
```

### Rollback

```bash
PREVIOUS_VERSION="1.4.0"

aws s3 sync "s3://cdn-bucket/auth/${PREVIOUS_VERSION}/" \
            "s3://cdn-bucket/auth/latest/" \
  --cache-control "public, max-age=60"

echo "Rolled back auth → ${PREVIOUS_VERSION}"
```

No host redeploy. No coordination with other teams.

### CDN directory structure

```
s3://cdn-bucket/
├── auth/
│   ├── 1.3.0/
│   │   ├── mf-manifest.json
│   │   ├── remoteEntry.js
│   │   └── assets/
│   │       ├── App.Cx8vA1.js
│   │       └── auth-store.B2kd9s.js
│   ├── 1.4.0/  ...
│   ├── 1.4.1/  ...
│   └── latest/ → 1.4.1  (redirect / symlink)
│
├── dashboard/
│   └── ...
├── profile/
│   └── ...
└── ui/
    └── ...
```

---

## Environment Variables

| Variable | Values | Description |
|----------|--------|-------------|
| `MF_ENV` | `dev` \| `staging` \| `prod` | Selects the remote URL registry. Defaults to `dev`. |

```bash
# Run host against staging remotes
MF_ENV=staging npm run dev --workspace=apps/host
```

The registry is defined in `apps/host/module-federation/remotes.ts` — the single source of truth for all remote URLs across all environments.

---

## Troubleshooting

### RUNTIME-003 — Failed to get manifest

```
Failed to get manifest: http://localhost:5001/mf-manifest.json
TypeError: Failed to fetch
```

**Cause:** The remote app is not running.
**Fix:** Start the remote first, then restart host.

---

### RUNTIME-004 — Failed to locate remote

```
Failed to locate remote. requestId: "ui/Button"
```

**Cause:** The remote is not registered in the federation runtime.
**Fix:** Ensure the remote is listed in `apps/host/module-federation/remotes.ts`.

---

### Remote loads but shows `RemoteUnavailable`

The `loadRemoteComponent` helper retries 3 times with exponential backoff before rendering the fallback. Check:

1. Is the remote's dev server running?
2. Is `mf-manifest.json` reachable at the registered URL?
3. Is the exposed path correct (`./auth-app`, `./dashboard-app`, etc.)?

---

### TypeScript error — Cannot find module `'remote/component'`

Add a declaration to `apps/host/remote.d.ts`:

```typescript
declare module 'payments/payments-app'
```

---

### `shared` singleton not working — two instances of store

Ensure **all** remotes that consume the shared package declare it with `singleton: true`:

```typescript
shared: {
  shared: { singleton: true },
}
```

If one remote omits this, it gets its own instance and state won't sync.
