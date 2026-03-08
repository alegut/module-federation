<script setup lang="ts">
import { authStore } from 'auth_app/auth-store'
import { UIButton } from 'ui-library'
import AnalyticsWidget from './widgets/AnalyticsWidget.vue'
import RevenueWidget from './widgets/RevenueWidget.vue'
import ActivityWidget from './widgets/ActivityWidget.vue'
</script>

<template>
  <h2>Dashboard</h2>

  <p v-if="authStore.user">Hello {{ authStore.user.name }}</p>

  <p v-else>Not logged in</p>

  <UIButton label="Refresh Data" />

  <div class="widgets">
    <AnalyticsWidget />
    <RevenueWidget />
    <ActivityWidget />
  </div>
</template>
