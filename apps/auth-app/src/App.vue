<script setup lang="ts">
import { authStore } from './auth-store'
import { UIButton } from 'ui-library'

const login = () => {
  authStore.login()
}
</script>

<template>
  <h2>Auth App</h2>

  <p v-if="authStore.user">Logged as {{ authStore.user.name }}</p>

  <UIButton v-if="!authStore.user" label="Login" @click="login" />
</template>
