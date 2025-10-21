<template>
  <div class="modal is-active">
    <div class="modal-background" @click="close"></div>
    <div class="modal-card">
      <header class="modal-card-head">
        <p class="modal-card-title">原始 Shodan 数据</p>
        <button class="delete" aria-label="close" @click="close"></button>
      </header>
      <section class="modal-card-body">
        <json-viewer
      :value="raw"
      :expand-depth="2"
      copyable
      boxed
      sort
      theme="dark"
      virtual
      :height="400"
      :item-height="22"
    />
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import type { ShodanMatch } from '../types';
defineProps<{
  raw: ShodanMatch
}>();

const emit = defineEmits(['close']);

function close() {
  emit('close');
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    close();
  }
}
onMounted(() => window.addEventListener('keydown', handleKeydown));
onUnmounted(() => window.removeEventListener('keydown', handleKeydown));
</script>

<style scoped>
/* 4. 使用 Bulma 的样式，并进行夜间模式微调 */
.modal-card {
  width: 90%;
  max-width: 800px; /* 可以适当加宽以更好地展示JSON */
  border-radius: 8px;
}
.modal-card-head {
  background-color: #2a3141;
  border-bottom: 1px solid #344a5a;
}
.modal-card-title {
  color: #a6e8dc;
  font-weight: 600;
}
.modal-card-body {
  background-color: #1c212b;
  padding: 1.5rem;
  /* 为 JSON 树提供一个基础样式 */
  color: #abb2bf;
  max-height: 70vh; /* 限制最大高度，使其可滚动 */
}
.delete {
  background-color: rgba(10,10,10,.2);
}
.delete:hover {
  background-color: rgba(10,10,10,.3);
}
</style>
