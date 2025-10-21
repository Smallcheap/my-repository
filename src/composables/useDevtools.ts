// src/composables/useDevtools.ts

import { ref, onUnmounted } from 'vue';
import { addListener, launch, stop } from 'devtools-detector';

const isDevtoolsOpen = ref(false);

let isInitialized = false;
export function initDevtoolsDetector() {
  if (import.meta.env.VITE_ENABLE_DEVTOOLS_DETECTION !== 'true') {
    return;
  }
  
  if (isInitialized) return;

  const onDevtoolsChange = (isOpen: boolean) => {
    isDevtoolsOpen.value = isOpen;
  };

  // 直接调用 addListener 注册回调，它没有返回值
  addListener(onDevtoolsChange);
  
  launch();
  
  isInitialized = true;

  onUnmounted(() => {
    // stop() 是该库提供的官方清理方法
    stop();
    isInitialized = false;
  });
}

export function useDevtools() {
  return {
    isDevtoolsOpen
  };
}
