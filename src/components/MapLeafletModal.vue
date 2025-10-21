<template>
  <div class="modal-mask" @click.self="close">
    <div class="modal-card">
      <header class="modal-card-head">
        <p class="modal-card-title">{{ location || '地理位置' }}</p>
        <button class="delete" aria-label="close" @click="close"></button>
      </header>
      <section class="modal-card-body">
        <MapLeaflet
          :lat="lat"
          :lng="lng"
          :location="location"
        />
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import MapLeaflet from './MapLeaflet.vue'; // 引入地图组件

defineProps<{
  lat: number;
  lng: number;
  location?: string;
}>();

// 1. 定义 'close' 事件
const emit = defineEmits(['close']);

// 2. 关闭函数调用 emit
function close() {
  emit('close');
}

// 3. (推荐) 增加 Escape 键关闭功能
function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    close();
  }
}
onMounted(() => window.addEventListener('keydown', handleKeydown));
onUnmounted(() => window.removeEventListener('keydown', handleKeydown));
</script>

<style scoped>
/* 使用 Bulma 的标准 Modal 样式 */
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.75);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1200;
}
.modal-card {
  width: 90%;
  max-width: 640px;
  display: flex;
  flex-direction: column;
  max-height: calc(100vh - 40px);
  overflow: hidden; /* 防止内容溢出圆角 */
  border-radius: 8px; /* 给模态框本身也加上圆角 */
}
.modal-card-head {
  background-color: #363636;
  border-bottom: 1px solid #4a4a4a;
  padding: 15px 20px;
  color: white;
}
.modal-card-title {
  color: #fff;
  font-size: 1.25rem;
  font-weight: 600;
  line-height: 1;
  margin: 0;
}
.modal-card-body {
  padding: 0; /* 让地图填满内容区域 */
  background: #f5f5f5;
  flex-grow: 1;
  flex-shrink: 1;
  overflow: auto;
}
.delete {
  -webkit-touch-callout: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
  user-select: none;
  -moz-appearance: none;
  -webkit-appearance: none;
  background-color: rgba(54,54,54,.2);
  border: none;
  border-radius: 9999px;
  cursor: pointer;
  pointer-events: auto;
  display: inline-block;
  flex-grow: 0;
  flex-shrink: 0;
  font-size: 1rem;
  height: 24px;
  max-height: 24px;
  max-width: 24px;
  min-height: 24px;
  min-width: 24px;
  outline: 0;
  position: relative;
  vertical-align: top;
}
.delete:before, .delete:after {
  background-color: #fff;
  content: "";
  display: block;
  left: 50%;
  position: absolute;
  top: 50%;
  transform: translateX(-50%) translateY(-50%) rotate(45deg);
  transform-origin: center center;
}
.delete:before {
  height: 2px;
  width: 50%;
}
.delete:after {
  height: 50%;
  width: 2px;
}
.delete:hover {
  background-color: rgba(54,54,54,.4);
}
</style>
