<script setup lang="ts"></script>

<template>
  <div class="layout">
    <header>
      <h1>Microfrontends Demo</h1>
    </header>

    <nav>
      <RouterLink to="/auth">Auth</RouterLink>
      <RouterLink to="/dashboard">Dashboard</RouterLink>
      <RouterLink to="/profile">Profile</RouterLink>
    </nav>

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
