<template>
  <div>
    <h2 class="title is-4">
      搜索结果 (共 {{ result.total.toLocaleString() }} 条
      <span v-if="result.total > 1000" class="has-text-grey-light is-size-6">
        / 仅显示前 1000 条
      </span>
      )
    </h2>
    <TransitionGroup name="list" tag="div" class="results-list">
      <div v-for="match in result.matches" :key="match.ip_str + ':' + match.port" class="block">
        <div class="card result-card">
          <header class="card-header card-header-wrap">
            <p class="card-header-title word-break">
              <span class="ip-port clickable" @click="$emit('query-ip', match.ip_str)">
                {{ match.ip_str }}:{{ match.port }}
              </span>
              <span class="has-text-grey-light ml-4 word-break">{{ match.org }}</span>
            </p>
            <div class="card-header-extra">
              <button class="button is-link is-light is-small" @click="openMore(match)">
                展示更多数据
              </button>
            </div>
          </header>
          <div class="card-content card-content-list">
            <ul class="match-fields-list">
              <li><b>端口:</b> {{ match.port }}</li>
              <li v-if="match.product || match.version">
                <b>服务:</b> {{ match.product || '-' }}
                <span v-if="match.version">({{ match.version }})</span>
              </li>
              <li v-if="match.os">
                <b>操作系统:</b> {{ match.os }}
              </li>
              <li v-if="match.hostnames && match.hostnames.length">
                <b>主机名:</b> <span class="word-break">{{ match.hostnames.join(', ') }}</span>
              </li>
              <li v-if="match.domains && match.domains.length">
                <b>域名:</b> <span class="word-break">{{ match.domains.join(', ') }}</span>
              </li>
              <li v-if="match.location && (match.location.country_name || match.location.city)">
                <b>地理位置:</b>
                <span class="geo-link" @click="showMap(match)">
                  {{ match.location.country_name || '' }} {{ match.location.city || '' }}
                  <template v-if="match.location.latitude && match.location.longitude">
                    ({{ match.location.latitude }}, {{ match.location.longitude }})
                  </template>
                  <i class="fas fa-map-marker-alt ml-1"></i>
                </span>
              </li>
              <li v-if="match.timestamp">
                <b>发现时间:</b> {{ new Date(match.timestamp).toLocaleString() }}
              </li>
              <li v-if="match.cpe && match.cpe.length">
                <b>CPE:</b> <span class="word-break">{{ Array.isArray(match.cpe) ? match.cpe.join(', ') : match.cpe }}</span>
              </li>
              <li v-if="match.tags && match.tags.length">
                <b>标签:</b> <span class="word-break">{{ match.tags.join(', ') }}</span>
              </li>
              <li v-if="match.asn"><b>ASN:</b> {{ match.asn }}</li>
              <li v-if="match.isp"><b>ISP:</b> {{ match.isp }}</li>
              <li v-if="match.vulns && (Array.isArray(match.vulns) ? match.vulns.length : Object.keys(match.vulns).length)">
                <b>漏洞:</b>
                <span class="ml-2">
                  <template v-if="Array.isArray(match.vulns)">
                    <VulnModal v-for="cve in match.vulns" :key="cve" :cve="String(cve)" class="mr-2 mb-1" />
                  </template>
                  <template v-else>
                    <VulnModal v-for="(_, key) in match.vulns" :key="String(key)" :cve="String(key)" class="mr-2 mb-1" />
                  </template>
                </span>
              </li>
            </ul>
            <div v-if="match.http">
              <json-viewer
                :value="match.http"
                :expand-depth="2"
                copyable
                boxed
                sort
                theme="dark"
                style="margin-top: .5em; margin-bottom: .3em;"
              />
            </div>
            <div v-if="match.ssl">
              <json-viewer
                :value="match.ssl"
                :expand-depth="2"
                copyable
                boxed
                sort
                theme="dark"
                style="margin-top: .5em; margin-bottom: .3em;"
              />
            </div>
          </div>
        </div>
      </div>
    </TransitionGroup>
    <nav v-if="totalPages > 1" class="pagination is-centered mt-5" role="navigation" aria-label="pagination">
      <a 
        class="pagination-previous" 
        @click.prevent="changePage(currentPage - 1)" 
        :disabled="currentPage <= 1">
        上一页
      </a>
      <a 
        class="pagination-next" 
        @click.prevent="changePage(currentPage + 1)" 
        :disabled="currentPage >= totalPages">
        下一页
      </a>
      <ul class="pagination-list">
        <li v-for="page in pages" :key="String(page)">
          <span v-if="page === '...'" class="pagination-ellipsis">&hellip;</span>
          <a 
            v-else
            class="pagination-link"
            :class="{ 'is-current': page === currentPage }"
            @click.prevent="changePage(page)"
          >{{ page }}</a>
        </li>
      </ul>
    </nav>
    <MapLeafletModal
      v-if="showMapModal"
      :lat="modalLat"
      :lng="modalLng"
      :location="modalLocation"
      @close="showMapModal = false"
    />
    <ShodanMoreModal v-if="showMoreModal" :raw="moreRaw" @close="closeMore"/>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import MapLeafletModal from './MapLeafletModal.vue'
import ShodanMoreModal from './ShodanMoreModal.vue'
import VulnModal from './VulnModal.vue'

const props = defineProps<{
  result: any,
  currentPage: number
}>()
const emit = defineEmits(['page-change', 'query-ip'])

const showMapModal = ref(false)
const modalLat = ref(0)
const modalLng = ref(0)
const modalLocation = ref('')

function showMap(match: any) {
  if (match.location && match.location.latitude && match.location.longitude) {
    modalLat.value = match.location.latitude
    modalLng.value = match.location.longitude
    modalLocation.value = (match.location.country_name || '') + ' ' + (match.location.city || '')
    showMapModal.value = true
  }
}

const showMoreModal = ref(false)
const moreRaw = ref<any>(null)
function openMore(match: any) {
  moreRaw.value = match
  showMoreModal.value = true
}
function closeMore() {
  showMoreModal.value = false
}

const MAX_ACCESSIBLE_RESULTS = 1000
const RESULTS_PER_PAGE = 100

const totalPages = computed(() => {
  if (!props.result || !props.result.total) { return 0 }
  const accessibleTotal = Math.min(props.result.total, MAX_ACCESSIBLE_RESULTS)
  return Math.ceil(accessibleTotal / RESULTS_PER_PAGE)
})

const pages = computed(() => {
  const C = props.currentPage
  const T = totalPages.value
  if (T <= 1) return []
  if (T <= 7) return Array.from({length: T}, (_, i) => i + 1)
  if (C < 5) return [1, 2, 3, 4, 5, '...', T]
  if (C > T - 4) return [1, '...', T - 4, T - 3, T - 2, T - 1, T]
  return [1, '...', C - 1, C, C + 1, '...', T]
})

function changePage(page: number | string) {
  if (typeof page === 'number' && page > 0 && page <= totalPages.value && page !== props.currentPage) {
    emit('page-change', page)
  }
}
</script>

<style scoped>
.results-list {
  display: flex;
  flex-direction: column;
  gap: 1.3em;
}
.result-card {
  border: 1px solid #444;
  border-radius: 11px;
  box-shadow: 0 2px 16px #20e9d125;
  background: #202a31;
  overflow: hidden;
}
.card-header-wrap {
  flex-wrap: wrap;
  word-break: break-all;
  gap: 0.5em;
}
.card-header-title {
  font-size: 1.07em;
  color: #84f5d9;
  align-items: center;
  min-width: 0;
  flex: 1;
  word-break: break-all;
  white-space: normal;
}
.card-header-extra {
  margin-right: 1.2em;
}
.ip-port {
  color: #1ec7ae;
  font-weight: bold;
  cursor: pointer;
  transition: color .15s;
  text-decoration: underline;
  word-break: break-all;
}
.ip-port:hover {
  color: #ff9e53;
}
.match-fields-list {
  list-style: none;
  padding: 0;
  margin: 0 0 .5em 0;
  font-size: 1.01em;
  display: flex;
  flex-wrap: wrap;
  gap: 0.25em 1.3em;
}
.match-fields-list li {
  min-width: 180px;
  margin-bottom: 0.25em;
  word-break: break-all;
  white-space: pre-line;
  display: inline-block;
}
.geo-link {
  color: #18c7b1;
  cursor: pointer;
  text-decoration: underline;
  margin-left: .15em;
  transition: color .17s;
}
.geo-link:hover {
  color: #fa7e6e;
}
.word-break {
  word-break: break-all;
  white-space: pre-line;
  overflow-wrap: break-word;
}
.extra-json {
  background: #202e31;
  color: #c0efe8;
  border-radius: 6px;
  padding: .4em .7em;
  font-size: 0.97em;
  margin-top: .38em;
  margin-bottom: .22em;
  overflow-x: auto;
  max-width: 100%;
  word-break: break-all;
  white-space: pre-wrap;
}
@media (max-width: 700px) {
  .match-fields-list li { min-width: 120px; }
  .result-card { border-radius: 7px; }
  .card-header-title { font-size: 1.0em; }
}
</style>

