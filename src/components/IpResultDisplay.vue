<template>
  <div>
    <h2 class="title is-4 glowing-text">IP 详情: {{ result.query.ip }}</h2>
    
    <div class="tabs is-boxed">
      <ul>
        <li :class="{ 'is-active': activeTab === 'basic' }"><a @click="activeTab = 'basic'">基本信息</a></li>
        <li :class="{ 'is-active': activeTab === 'ports' }" v-if="result.openPorts.length > 0">
          <a @click="activeTab = 'ports'">
            开放端口 <span class="tag is-info is-light ml-2">{{ result.openPorts.length }}</span>
          </a>
        </li>
        <li :class="{ 'is-active': activeTab === 'certs' }" v-if="portsWithCerts.length > 0">
          <a @click="activeTab = 'certs'">
            证书信息 <span class="tag is-primary is-light ml-2">{{ portsWithCerts.length }}</span>
          </a>
        </li>
        <li :class="{ 'is-active': activeTab === 'vulns' }" v-if="result.vulnerabilities.length > 0">
           <a @click="activeTab = 'vulns'">
            漏洞信息 <span class="tag is-danger is-light ml-2">{{ result.vulnerabilities.length }}</span>
          </a>
        </li>
      </ul>
    </div>
    
    <div class="tab-content dark-bg">
      <div v-show="activeTab === 'basic'" class="box content">
        <dl class="definition-list">
          <template v-for="(value, key) in result.basicInfo" :key="key">
            <dt>{{ key }}</dt>
            <dd>{{ formatInfoValue(value) }}</dd>
          </template>
        </dl>
      </div>

      <div v-show="activeTab === 'ports'" class="box">
        <div v-if="!result.openPorts.length" class="has-text-grey">无开放端口信息</div>
        <div v-else class="port-grid">
          <div v-for="portInfo in result.openPorts" :key="portInfo.port" class="port-tag">
            <span class="port-number">{{ portInfo.port }}/{{ portInfo.transport }}</span>
            <span class="port-product">{{ portInfo.product || 'Unknown Service' }}</span>
          </div>
        </div>
      </div>
      
      <div v-show="activeTab === 'certs'" class="certs-section">
        <div v-if="!portsWithCerts.length" class="has-text-grey has-text-centered">此IP的开放端口中未发现SSL证书信息。</div>
        <div v-for="port in portsWithCerts" :key="port.port" class="card mb-4 cert-card">
          <header class="card-header">
            <p class="card-header-title">端口 {{ port.port }} - SSL/TLS 证书详情</p>
          </header>
          <div class="card-content">
            <table class="table is-narrow is-fullwidth cert-table">
              <tbody>
                <tr>
                  <th>通用名称 (CN)</th>
                  <td>{{ port.ssl?.cert?.subject?.CN || 'N/A' }}</td>
                </tr>
                <tr>
                  <th>颁发者 (Issuer)</th>
                  <td>{{ port.ssl?.cert?.issuer?.CN || 'N/A' }}</td>
                </tr>
                <tr>
                  <th>颁发日期 (Issued)</th>
                  <td>
                    {{ port.ssl?.cert?.issued ? new Date(port.ssl.cert.issued).toLocaleString() : 'N/A' }}
                  </td>
                </tr>
                <tr>
                  <th>过期日期 (Expires)</th>
                  <td>
                    {{ port.ssl?.cert?.expires ? new Date(port.ssl.cert.expires).toLocaleString() : 'N/A' }}
                  </td>
                </tr>
                <tr>
                  <th>支持的协议版本</th>
                  <td>
                    <div class="tags">
                      <span v-for="version in port.ssl?.versions || []" :key="version" class="tag is-info is-light">{{ version.replace('TLSv', 'TLS v') }}</span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div v-show="activeTab === 'vulns'" class="box">
        <div v-if="!result.vulnerabilities.length" class="has-text-grey">无漏洞信息</div>
        <div v-else>
          <VulnModal
            v-for="vuln in result.vulnerabilities"
            :key="vuln.cve"
            :cve="vuln.cve"
            class="mr-2 mb-2"
          />  
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import type { IpQueryResult, OpenPort } from '../types';
import VulnModal from './VulnModal.vue';
const props = defineProps<{ result: IpQueryResult }>();
const activeTab = ref('basic');

const portsWithCerts = computed((): OpenPort[] => {
  return props.result.openPorts.filter(p => p.ssl && p.ssl.cert);
});

function formatInfoValue(value: string | string[] | null): string {
  if (Array.isArray(value)) {
    return value.length > 0 ? value.join(', ') : 'N/A';
  }
  return value || 'N/A';
}

watch(() => props.result, () => {
    activeTab.value = 'basic';
}, { immediate: true });
</script>

<style scoped>
.tabs.is-boxed a { border-color: #444; }
.tabs.is-boxed li.is-active a { background-color: #1a1a1a; border-bottom-color: transparent !important; }
.box,
.tab-content,
.certs-section {
  background-color: #1a1a1a !important;
  color: #eaeaea;
  border-radius: 8px;
  box-shadow: 0 2px 10px #1ec7ae20;
}

/* 修正端口卡片 */
.port-grid { display: flex; flex-wrap: wrap; gap: 0.75rem; }
.port-tag {
  background-color: #23272a;
  padding: 0.6rem 1.15rem;
  border-radius: 7px;
  border-left: 3px solid #00d1b2;
  display: flex;
  flex-direction: column;
  min-width: 110px;
  box-shadow: 0 1px 3px #0002;
}
.port-number {
  font-weight: 600;
  color: #fff !important;
  font-size: 1.11em;
  text-shadow: 0 1px 2px #0005;
}
.port-product {
  font-size: 0.88rem;
  color: #70e6d3 !important;
  font-weight: 400;
  margin-top: 0.12em;
}

/* 证书信息卡片与表格样式 */
.certs-section {
  background: #181d21 !important;
  padding: 1.5em 1em;
  border-radius: 12px;
}
.cert-card {
  background: #222324 !important;
  border: 1px solid #00d1b250;
  border-radius: 10px;
  margin-bottom: 1.1em;
  box-shadow: 0 2px 7px #00d1b220;
}
.card-header-title { color: #69ffe4 !important; }
.cert-table,
.cert-table th,
.cert-table td {
  background: transparent !important;
  color: #EAEAEA !important;
  border-color: #355 !important;
}
.cert-table th {
  width: 160px;
  color: #58d8fa !important;
  font-weight: 500;
}
.cert-table td {
  color: #eaeaea !important;
  text-shadow: 0 1px 1px #0003;
}

.tab-content,
.box,
.card,
.certs-section {
  background: #181d21 !important;
  color: #eaeaea !important;
}

.table th,
.table td {
  color: #EAEAEA !important;
  text-shadow: 0 1px 1px rgba(0,0,0,0.12);
  background: transparent !important;
}

.definition-list { display: grid; grid-template-columns: auto 1fr; gap: 1rem 2rem; }
.definition-list dt { font-weight: 500; color: #6edec9; text-transform: capitalize; text-align: right; }
.definition-list dd { color: #EAEAEA; word-break: break-all; }
.tabs li.is-active a {
    color: hsl(0deg 0% 100%) !important;
}
</style>

