<script setup lang="ts">
import { computed } from 'vue'
import type { PluginSlotName } from './slots'
import { getPluginsForSlot } from './registry'

const props = defineProps<{
  name: PluginSlotName
}>()

const plugins = computed(() => getPluginsForSlot(props.name))
</script>

<template>
  <div class="plugin-slot" :data-slot="name">
    <div v-for="plugin in plugins" :key="plugin.id">
      {{ plugin.id }}
    </div>
  </div>
</template>
