<template>
  <div>
    <span class="tag is-danger is-medium cve-tag" @click="openModal">
      {{ props.cve }}
    </span>

    <div v-if="isModalActive" class="modal is-active">
      <div class="modal-background" @click="closeModal"></div>
      <div class="modal-card" ref="modalCardRef">
        <header class="modal-card-head">
          <p class="modal-card-title">
            {{ vulnId }}
            <span v-if="cvssScore" class="ml-3 tag" :class="cvssClass">
              {{ cvssScore }} {{ baseSeverity }}
            </span>
          </p>
          <button class="delete" aria-label="close" @click="closeModal"></button>
        </header>
        
        <section class="modal-card-body">
          <div v-if="loading" class="loading-container">
            <svg class="spinner" viewBox="0 0 50 50">
              <circle class="path" cx="25" cy="25" r="20" fill="none" stroke-width="5"></circle>
            </svg>
            <p class="loading-text">加载中…</p>
          </div>
          <div v-else-if="error" class="has-text-danger has-text-centered">
            <p><strong>数据加载失败</strong></p>
            <p class="is-size-7 mt-2">{{ error }}</p>
          </div>
          <div v-else-if="data" class="content">
            <div v-if="sanitizedDescription">
              <b>描述：</b>
              <span v-html="sanitizedDescription"></span>
            </div>
            <div v-if="formattedPublishedDate" class="mt-2">
              <b>发布日期：</b> {{ formattedPublishedDate }}
            </div>
            <div v-if="vendors.length" class="mt-2">
              <b>影响厂商/产品：</b> <span>{{ vendors.join('，') }}</span>
            </div>
            <div v-if="problemType" class="mt-2">
              <b>危害类型：</b> {{ problemType }}
            </div>
            <div v-if="cvssVector" class="mt-2">
              <b>CVSS 向量：</b> <code>{{ cvssVector }}</code>
            </div>
            <div v-if="limitedRefs.length" class="mt-2">
              <b>参考链接：</b>
              <ul>
                <li v-for="ref in limitedRefs" :key="ref.url">
                  <a :href="ref.url" target="_blank" rel="noopener noreferrer">{{ ref.name || ref.url }}</a>
                </li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue';
import DOMPurify from 'dompurify';
import { useCveApi } from '../composables/useCveApi';

const props = defineProps({
  cve: {
    type: String,
    required: true,
  },
});

const { data, loading, error, fetchCve } = useCveApi();

const isModalActive = ref(false);
const modalCardRef = ref<HTMLDivElement | null>(null);

const openModal = () => {
  isModalActive.value = true;
  if (!data.value) {
    fetchCve(props.cve);
  }
};

const closeModal = () => {
  isModalActive.value = false;
};

// --- Computed Properties ---
const CVSS_CRITICAL_THRESHOLD = 9.0;
const CVSS_HIGH_THRESHOLD = 7.0;

const vulnId = computed(() => data.value?.cveMetadata?.cveId || props.cve);

const sanitizedDescription = computed(() => {
  const rawHtml = data.value?.containers?.cna?.descriptions?.[0]?.value || '';
  return DOMPurify.sanitize(rawHtml);
});

const formattedPublishedDate = computed(() => {
  const published = data.value?.cveMetadata?.datePublished;
  if (!published) return '';
  try {
    return new Date(published).toLocaleDateString('zh-CN');
  } catch {
    return published.split('T')[0];
  }
});

const cvssScore = computed(() => data.value?.containers?.cna?.metrics?.[0]?.cvssV3_1?.baseScore);
const baseSeverity = computed(() => data.value?.containers?.cna?.metrics?.[0]?.cvssV3_1?.baseSeverity || '');
const cvssVector = computed(() => data.value?.containers?.cna?.metrics?.[0]?.cvssV3_1?.vectorString || '');

const cvssClass = computed(() => {
  const score = cvssScore.value;
  if (typeof score !== 'number') return 'is-light';
  if (score >= CVSS_CRITICAL_THRESHOLD) return 'is-danger';
  if (score >= CVSS_HIGH_THRESHOLD) return 'is-warning';
  if (score > 0) return 'is-info';
  return 'is-light';
});

const vendors = computed(() => {
  const affected = data.value?.containers?.cna?.affected || [];
  return affected.map(a => {
    const versions = (a.versions || []).map(v => 
        v.versionType === 'custom'
        ? (v.lessThanOrEqual ? `≤ ${v.lessThanOrEqual}` : '')
        : v.version
    ).filter(Boolean).join(', ');
    return `${a.vendor || ''} ${a.product || ''} (${versions})`.trim();
  }).filter(Boolean);
});

const problemType = computed(() => data.value?.containers?.cna?.problemTypes?.[0]?.descriptions?.[0]?.description || '');

// --- 修复点 2: 精简链接 ---
const limitedRefs = computed(() => {
    const allRefs = data.value?.containers?.cna?.references || [];
    // 使用 slice 截取前三个元素
    return allRefs.slice(0, 3);
});

// --- Accessibility & Side Effects ---
const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    closeModal();
  }
};

watch(isModalActive, async (isActive) => {
  if (isActive) {
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeydown);
    await nextTick();
    const closeButton = modalCardRef.value?.querySelector('.delete') as HTMLElement | null;
    closeButton?.focus();
  } else {
    document.body.style.overflow = '';
    window.removeEventListener('keydown', handleKeydown);
  }
}, { flush: 'post' });

</script>

<style scoped>
.cve-tag {
  cursor: pointer;
  user-select: none;
}

/* --- 修复点 1: 内容溢出滚动 --- */
.modal-card {
  width: 640px;
  max-width: 95vw;
  background-color: #222324;
  color: #EAEAEA;
  border-radius: 6px;
  
  /* 关键改动：让 modal-card 成为 flex 容器，并限制其最大高度 */
  display: flex;
  flex-direction: column;
  max-height: calc(100vh - 40px); /* 视口高度减去上下边距 */
}

.modal-card-head {
  background-color: #333435;
  border-bottom: 1px solid #4a4a4a;
  border-top-left-radius: 6px;
  border-top-right-radius: 6px;

  /* 关键改动：头部高度固定，不收缩 */
  flex-shrink: 0;
}

.modal-card-body {
  background-color: #222324;
  
  /* 关键改动：内容区可滚动，并填充剩余空间 */
  flex-grow: 1;
  overflow-y: auto;
  
  /* 恢复 display 默认值，让 flex 布局在子元素上生效 */
  display: block; 
}
/* --- 修复点 1 结束 --- */


.modal-card-body .content {
    width: 100%;
}
.modal-card-body .content code {
    background-color: #333435;
    color: #00d1b2;
    padding: 0.2em 0.4em;
    border-radius: 3px;
}
.modal-card-body .content a {
    color: #3298dc;
}
.modal-card-body .content a:hover {
    color: #4aa5e3;
}
.loading-container {
  /* 确保加载动画在 flex 容器中正确居中 */
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 250px;
  width: 100%;
}
.has-text-centered {
  width: 100%; /* 确保错误信息也能撑满并居中 */
}

button.delete::before, button.delete::after {
  background-color: #EAEAEA;
}
button.delete:hover {
  background-color: rgba(255, 255, 255, 0.2);
}

.spinner {
  animation: rotate 2s linear infinite;
  width: 50px;
  height: 50px;
}
.spinner .path {
  stroke: #00d1b2;
  stroke-linecap: round;
  animation: dash 1.5s ease-in-out infinite;
}

@keyframes rotate {
  100% {
    transform: rotate(360deg);
  }
}

@keyframes dash {
  0% {
    stroke-dasharray: 1, 150;
    stroke-dashoffset: 0;
  }
  50% {
    stroke-dasharray: 90, 150;
    stroke-dashoffset: -35;
  }
  100% {
    stroke-dasharray: 90, 150;
    stroke-dashoffset: -124;
  }
}
</style>
