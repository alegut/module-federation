<script setup lang="ts">
import type { PluginSlotName } from './slots'

defineProps<{
  name: PluginSlotName
}>()
</script>

<template>
  <div class="plugin-slot" :data-slot="name" />
</template>
