<script setup lang="ts">
import { computed } from 'vue'
import type { PluginSlotName } from './slots'
import { getPluginsForSlot } from './registry'
import { loadPlugin } from './loadPlugin'

const props = defineProps<{
  name: PluginSlotName
}>()

const plugins = computed(() => getPluginsForSlot(props.name))
</script>

<template>
  <div class="plugin-slot" :data-slot="name">
    <component
      v-for="plugin in plugins"
      :is="loadPlugin(plugin.id, plugin.remote, plugin.module)"
      :key="plugin.id"
    />
  </div>
</template>
