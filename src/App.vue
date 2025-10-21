<template>
  <div id="app">
    <Login v-if="!isAuthenticated" />
    
    <template v-else>
      <vue-particles
        id="tsparticles"
        class="tsparticles-canvas"
        :options="particlesOptions"
        @particlesInit="onParticlesInit"
        @particlesLoaded="onParticlesLoaded"
      />

      <TheHeader @reset-state="logout" />
      <main class="container">
        <SearchContainer
          :is-loading="isSearching"
          :is-fetching-my-ip="isFetchingMyIp"
          :is-fetching-account-info="isFetchingAccountInfo"
          :is-privacy-checking="isPrivacyChecking"
          @perform-search="handleSearch"
          @fetch-my-ip="handleFetchMyIp"
          @fetch-account-info="handleFetchAccountInfo"
          @run-privacy-check="handlePrivacyCheck"
        />
        <ResultsContainer
          :is-loading="isSearching || isFetchingMyIp || isFetchingAccountInfo || isPrivacyChecking"
          :error="error"
          :results="results"
          :current-page="currentPage"
          @clear-error="error = null"
          @page-change="handlePageChange"
          @query-ip="handleIpDrillDown"
          @query-shodan="handleDrillDownToShodan"
          @perform-search="handleSearch"
        />
      </main>
    </template>

    <transition name="fade">
      <div v-if="isDevtoolsOpen" class="devtools-warning-overlay">
        检测到开发者工具已打开。为了安全，部分功能可能受限。
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch } from 'vue'
import Login from './views/Login.vue'
import { useAuth } from './composables/useAuth'
import { initDevtoolsDetector, useDevtools } from './composables/useDevtools';
import TheHeader from './components/TheHeader.vue'
import SearchContainer from './components/SearchContainer.vue'
import ResultsContainer from './components/ResultsContainer.vue'
import { useWebRTC } from './composables/useWebRTC'
import { useRequest } from './composables/useRequest'
import * as api from './services/api'

const { isAuthenticated, logout } = useAuth()
const { isDevtoolsOpen } = useDevtools();

watch(isDevtoolsOpen, (isOpen) => {
  if (isOpen) {
    while (true) {
      debugger;
    }
  }
});

onMounted(() => {
  initDevtoolsDetector();
});

const { getWebRTCIPs } = useWebRTC()
const { data: results, isLoading: isSearching, error, execute: executeSearch } = useRequest<any>()
const isFetchingMyIp = ref(false);
const isFetchingAccountInfo = ref(false);
const isPrivacyChecking = ref(false);

const currentQuery = ref('')
const currentPage = ref(1)

const particlesOptions = reactive({
  fullScreen: { enable: true },
  fpsLimit: 60,
  detectRetina: false,
  particles: {
    number: { value: 20, limit: 20, density: { enable: false} },
    color: { value: '#ffffff' },
    shape: { type: 'circle' },
    opacity: {
      value: 0.7,
      random: true,
      animation: { enable: true, speed: 0.6, minimumValue: 0.3 }
    },
    size: {
      value: { min: 2, max: 6 },
      random: true,
      animation: { enable: true, speed: 4, minimumValue: 1 }
    },
    links: {
      enable: true,
      distance: 120,
      color: '#ffffff',
      opacity: 0.4,
      width: 1,
      shadow: { enable: true, color: '#00e5ff', blur: 5 }
    },
    life: {
      duration: {
        sync: false,
        value: 9
      },
      count: 1
    },
    move: {
      enable: true,
      speed: 2.3,
      direction: 'none',
      outModes: 'bounce',
    },
    collisions: { enable: false }
  },
  interactivity: {
    events: {
      onHover: { enable: true, mode: 'grab' },
      onClick: { enable: true, mode: 'push' }
    },
    modes: {
      grab: { distance: 180, links: { opacity: 0.6 } },
      push: { quantity: 3 }
    }
  }
})

function onParticlesInit(engine: any) {
  console.log('🎛 Particles engine initialized', engine)
}

function onParticlesLoaded(container: any) {
  console.log('✨ Particles loaded', container)
}

const IP_REGEX = /^(?:\d{1,3}\.){3}\d{1,3}$/
const DOMAIN_REGEX = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9][a-z0-9-]{0,61}[a-z0-9]$/i

async function handleSearch({ query }: { query: string }) {
  currentQuery.value = query
  currentPage.value = 1
  results.value = null
  if (IP_REGEX.test(query)) await executeSearch(api.queryByIp(query))
  else if (DOMAIN_REGEX.test(query)) await executeSearch(api.queryByDomain(query))
  else await executeSearch(api.searchShodan(query, 1))
}

async function handlePageChange(page: number) {
  if (!currentQuery.value) return
  currentPage.value = page
  await executeSearch(api.searchShodan(currentQuery.value, page))
}

async function handleFetchMyIp() {
  currentQuery.value = ''
  currentPage.value = 1
  results.value = null;
  error.value = null;
  isFetchingMyIp.value = true;
  try {
    const ip = await api.getPublicIpFromClient();
    results.value = await api.getGeoIpFromSb(ip);
  } catch (e: any) {
    error.value = e.message || '获取IP信息失败';
  } finally {
    isFetchingMyIp.value = false;
  }
}

async function handleFetchAccountInfo() {
  results.value = null;
  error.value = null;
  isFetchingAccountInfo.value = true;
  try {
    results.value = await api.getAccountInfo();
  } catch (e: any) {
    error.value = e.message || '获取账户信息失败';
  } finally {
    isFetchingAccountInfo.value = false;
  }
}

async function handleIpDrillDown(ip: string) {
  currentQuery.value = `ip:${ip}`
  currentPage.value = 1
  await executeSearch(api.queryByIp(ip))
}

async function handleDrillDownToShodan(ip: string) {
  await handleSearch({ query: ip })
}

async function handlePrivacyCheck() {
  results.value = null;
  error.value = null;
  isPrivacyChecking.value = true;
  try {
    results.value = await (async () => {
      const [apiIpRes, webRtcIps] = await Promise.all([
        api.getMyIpFromServer(),
        getWebRTCIPs()
      ])
      const apiIp = apiIpRes.ip
      let geoLocation = null
      if (apiIp && IP_REGEX.test(apiIp)) {
        const geoIpRes = await api.getGeoIpInfo(apiIp)
        geoLocation = geoIpRes.location
      }
      const isLeaking = !!(apiIp && webRtcIps.public && apiIp !== webRtcIps.public)
      return { apiIp, webRtcLocalIp: webRtcIps.local, webRtcPublicIp: webRtcIps.public, geoLocation, isLeaking }
    })()
  } catch (e: any) {
    error.value = e.message || '隐私检测失败';
  } finally {
    isPrivacyChecking.value = false;
  }
}
</script>

<style scoped>
.tsparticles-canvas {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}
#app > * {
  position: relative;
  z-index: 1;
}
.devtools-warning-overlay {
  position: fixed;
  bottom: 1rem;
  right: 1rem;
  padding: 0.75rem 1.25rem;
  background-color: hsla(39, 100%, 55%, 0.9);
  color: #fff;
  font-weight: bold;
  z-index: 9999;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
  border-radius: 8px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.5s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
</style>
