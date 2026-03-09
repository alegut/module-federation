import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { loadPluginRemotes } from './module-federation/runtime/loadPluginRemotes'

// Plugin remotes are registered at runtime from plugin-remotes.json.
// Core remotes (auth_app, dashboard, profile, ui) stay static in vite.config.ts.
await loadPluginRemotes()

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')
