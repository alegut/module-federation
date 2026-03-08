<script setup lang="ts">
defineProps<{
  label: string;
}>();
</script>

<template>
  <button
    style="
      padding: 8px 16px;
      background: #42b883;
      border: none;
      color: white;
      border-radius: 6px;
      cursor: pointer;
    "
  >
    {{ label }}
  </button>
</template>
