<script setup lang="ts">
import { defineAsyncComponent } from 'vue'

const AnalyticsWidget = defineAsyncComponent(() => import('dashboard/analytics-widget'))

const RevenueWidget = defineAsyncComponent(() => import('dashboard/revenue-widget'))

const ActivityWidget = defineAsyncComponent(() => import('dashboard/activity-widget'))
</script>

<template>
  <h2>Dashboard</h2>

  <div style="display: grid; grid-template-columns: 1fr 1fr">
    <AnalyticsWidget />
    <RevenueWidget />
    <ActivityWidget />
  </div>
</template>
