<script setup lang="ts">
import PluginSlot from './plugins/PluginSlot.vue'
import { useFeatureFlags } from './feature-flags/useFeatureFlags'

const { getAllFlags } = useFeatureFlags()
const featureFlags = getAllFlags()
</script>

<template>
  <div class="layout">
    <header>
      <h1>Microfrontends Demo</h1>
      <PluginSlot name="header:right" />
    </header>

    <nav>
      <RouterLink to="/auth">Auth</RouterLink>
      <RouterLink to="/dashboard">Dashboard</RouterLink>
      <RouterLink to="/profile">Profile</RouterLink>
    </nav>

    <aside>
      <PluginSlot name="sidebar:bottom" />
    </aside>

    <main>
      <RouterView />
    </main>

    <!-- DEBUG: feature flags — remove before prod -->
    <pre style="position:fixed;bottom:8px;right:8px;background:#1e1e1e;color:#d4d4d4;font-size:11px;padding:8px 12px;border-radius:6px;margin:0;z-index:9999">
<b>feature flags</b>
<span v-for="(val, key) in featureFlags" :key="key">{{ key }}: {{ val }}
</span></pre>
  </div>
</template>

<style>
nav {
  display: flex;
  gap: 4px;
}
</style>
