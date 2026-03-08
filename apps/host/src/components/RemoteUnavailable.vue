<template>
  <div class="remote-unavailable">
    <div class="remote-unavailable__icon">⚠</div>
    <p class="remote-unavailable__title">Remote module unavailable</p>
    <p class="remote-unavailable__subtitle">The module could not be loaded. Please try refreshing the page.</p>
  </div>
</template>

<style scoped>
.remote-unavailable {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 48px 24px;
  color: #6b7280;
  text-align: center;
}

.remote-unavailable__icon {
  font-size: 32px;
  line-height: 1;
}

.remote-unavailable__title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #374151;
}

.remote-unavailable__subtitle {
  margin: 0;
  font-size: 14px;
}
</style>
