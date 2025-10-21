<template>
  <div class="loading-container">
    <div class="spinner"></div>
    <p class="loading-text mt-4">正在查询中...</p>
  </div>
</template>

<script setup lang="ts">
// This component requires no script logic.
</script>

<style scoped>
.loading-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 2rem;
  min-height: 200px;
}
.spinner {
  width: 50px;
  height: 50px;
  border: 5px solid rgba(0, 209, 178, 0.2); /* $primary with alpha */
  border-top-color: #00d1b2; /* $primary */
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
.loading-text {
  font-size: 1rem;
  color: #888;
  margin-top: 1rem;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>

