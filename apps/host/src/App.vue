<script setup lang="ts">
import PluginSlot from './plugins/PluginSlot.vue'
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
  </div>
</template>

<style>
nav {
  display: flex;
  gap: 4px;
}
</style>
