<template>
  <div class="box">
    <h2 class="title is-4 glowing-text">域名信息: {{ result.domain }}</h2>
    <div class="table-container">
      <table class="table is-bordered is-striped is-narrow is-hoverable is-fullwidth">
        <thead>
          <tr>
            <th>子域名</th>
            <th>记录类型</th>
            <th>记录值 / IP</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(record, index) in result.data" :key="index">
            <td>{{ record.subdomain }}</td>
            <td><span class="tag record-type">{{ record.type }}</span></td>
            <td>
              <a v-if="record.type === 'A'" @click.prevent="onIpClick(record.value)" :title="'查询 ' + record.value + ' 的Shodan信息'">
                {{ record.value }}
              </a>
              <span v-else>{{ record.value }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="mt-5 whois-section">
      <h3 class="title is-4 glowing-text">WHOIS 情报分析</h3>

      <div v-if="isLoading" class="has-text-centered">
        <div class="custom-spinner"></div>
        <p class="mb-2 mt-4">正在获取 WHOIS 情报...</p>
      </div>

      <div v-else-if="error" class="notification is-danger is-light">
        WHOIS 情报获取失败: {{ error }}
      </div>

      <div v-else-if="whoisData">
        <div class="columns is-multiline">
          <div class="column is-half"><strong>注册商:</strong> {{ whoisData.registrar }}</div>
          <div class="column is-half"><strong>创建日期:</strong> {{ formatDate(whoisData.creationDate) }}</div>
          <div class="column is-half"><strong>过期日期:</strong> <span :class="isExpiringSoon(whoisData.expirationDate) ? 'has-text-danger has-text-weight-bold' : ''">{{ formatDate(whoisData.expirationDate) }}</span></div>
          <div class="column is-half"><strong>更新日期:</strong> {{ formatDate(whoisData.updatedDate) }}</div>
        </div>

        <div class="field">
          <label class="label">安全状态</label>
          <div class="control">
            <div class="tags">
              <span class="tag" :class="dnssecStatus.class">{{ dnssecStatus.text }}</span>
              <span v-for="s in whoisData.status" :key="s.status" class="tag is-info is-light" :title="s.url">{{ s.status }}</span>
            </div>
          </div>
        </div>
        
        <div class="field">
          <label class="label">NAMESERVER</label>
          <div class="control">
            <div class="tags">
              <a v-for="ns in whoisData.nameServers" :key="ns" class="tag is-dark" :href="`https://dns.google/query?name=${ns}`" target="_blank" rel="noopener noreferrer" title="使用 Google DNS 查询此NS记录">
                {{ ns }} <i class="fas fa-external-link-alt ml-2"></i>
              </a>
            </div>
          </div>
        </div>

        <details class="mt-4">
          <summary class="is-clickable has-text-warning"><i class="fas fa-exclamation-triangle mr-2"></i><b>联系信息 (点击展开)</b></summary>
          <div class="notification is-warning is-light mt-2 sensitive-info">
            <p><strong>注册组织:</strong> {{ whoisData.registrantOrganization || 'N/A' }}</p>
            <p><strong>注册国家:</strong> {{ whoisData.registrantCountry || 'N/A' }}</p>
            <p><strong>注册人电话:</strong> {{ whoisData.registrantPhone || 'N/A' }}</p>
            <p><strong>注册人邮箱:</strong> {{ whoisData.registrantEmail || 'N/A' }}</p>
          </div>
        </details>

        <details class="mt-3">
          <summary class="is-clickable"><b>原始 WHOIS </b></summary>
          <pre class="raw-whois-content mt-2">{{ whoisData.rawWhoisContent }}</pre>
        </details>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import type { DomainQueryResult, WhoisResultData } from '../types';

const props = defineProps<{ result: DomainQueryResult }>();
const emit = defineEmits(['query-ip']);

const whoisData = ref<WhoisResultData | null>(null);
const isLoading = ref(false);
const error = ref<string | null>(null);

const token = import.meta.env.VITE_WHOIS_TOKEN as string;
const WHOIS_API = 'https://vip.520661.xyz/api/proxy/?url=https://whois.arksec.net/api/lookup';

watch(
  () => props.result.domain,
  async (domain) => {
    if (!domain) return;
    isLoading.value = true;
    error.value = null;
    try {
      const url = `${WHOIS_API}?query=${encodeURIComponent(domain)}`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'x-proxy-token': token
        }
      });
      if (!response.ok) throw new Error(`API 请求失败: ${response.status}`);
      const data = await response.json();
      if (data.status === true && data.result) {
        whoisData.value = data.result;
      } else {
        throw new Error(data.error || 'API 返回了无效的数据结构');
      }
    } catch (e: any) {
      error.value = e.message;
    } finally {
      isLoading.value = false;
    }
  },
  { immediate: true }
);

const dnssecStatus = computed(() => {
  const dnssec = whoisData.value?.dnssec?.toLowerCase();
  if (dnssec === 'unsigned' || dnssec === 'inactive') {
    return { text: 'DNSSEC: Unsigned', class: 'is-danger' };
  }
  if (dnssec?.includes('signed')) {
    return { text: 'DNSSEC: Signed', class: 'is-success' };
  }
  return { text: `DNSSEC: ${dnssec || 'Unknown'}`, class: 'is-light' };
});

function isExpiringSoon(dateString: string): boolean {
  if (!dateString) return false;
  const expirationDate = new Date(dateString);
  const now = new Date();
  const thirtyDays = 30 * 24 * 60 * 60 * 1000;
  return expirationDate.getTime() - now.getTime() < thirtyDays;
}

function onIpClick(ip: string) { emit('query-ip', ip); }
function formatDate(dateString: string) { return dateString ? new Date(dateString).toLocaleString('zh-CN') : 'N/A'; }
</script>

<style scoped>
.table { background-color: #1a1a1a; color: #EAEAEA; }
.table th { color: #ffffff; }
.table td, .table th { border-color: #444; }
.table.is-striped tbody tr:not(.is-selected):nth-child(even) { background-color: #222324; }
td a { color: #00d1b2; font-weight: 500; text-decoration: underline; cursor: pointer; }
.record-type { background-color: #2e2e2e; color: #00d1b2; font-weight: 500; }

.whois-section {
  border-top: 1px dashed #444;
  padding-top: 1.25rem;
}
.label {
  color: #aaa;
  font-size: 0.9rem;
  font-weight: bold;
  text-transform: uppercase;
}
.columns { color: #EAEAEA; }
.columns strong { color: #888; margin-right: 0.5rem; }
.fa-external-link-alt { font-size: 0.8em; opacity: 0.7; }
details > summary {
  color: #ccc;
  cursor: pointer;
  outline: none;
}
details[open] > summary {
  color: #00d1b2;
}
pre.raw-whois-content, .sensitive-info {
  background-color: #222324;
  border-radius: 4px;
  padding: 1em;
  white-space: pre-wrap;
  word-break: break-all;
  max-height: 400px;
  overflow-y: auto;
  border-left: 3px solid #57dd85;
}
.sensitive-info {
  border-left-color: #ffdd57;
}

/* 美化加载动画 */
.custom-spinner {
  margin: 1.7em auto 0 auto;
  width: 2.7em;
  height: 2.7em;
  border: 0.35em solid #b9f5f5;
  border-top: 0.35em solid #00d1b2;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  display: inline-block;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
.table th,
.table td {
  color: #EAEAEA !important;
  text-shadow: 0 1px 1px rgba(0,0,0,0.13);
}

.table td span {
  color: #EAEAEA !important;
}

a.tag { transition: background-color 0.2s, color 0.2s; }a.tag:hover { background-color: #383838; color: #000; } 

</style>




