<template>
  <div class="privacy-check-result">
    <div class="card-row">
      <div class="result-card card-api">
        <div class="card-title">
          <i class="fas fa-server mr-1"></i> 服务器视角 (API)
        </div>
        <div><b>IP地址:</b> <span>{{ result.apiIp }}</span></div>
        <div><b>地理位置:</b> <span>{{ locationText }}</span></div>
      </div>
      <div class="result-card card-webrtc">
        <div class="card-title">
          <i class="fab fa-firefox-browser mr-1"></i> 浏览器视角 (WebRTC)
        </div>
        <div><b>内网IP:</b> <span>{{ result.webRtcLocalIp || '-' }}</span></div>
        <div><b>公网IP:</b> <span>{{ result.webRtcPublicIp || '-' }}</span></div>
      </div>
    </div>

    <div class="leak-row" :class="result.isLeaking ? 'is-danger' : 'is-success'">
      <b>{{ result.isLeaking ? '存在泄露风险' : 'IP一致，无泄露风险' }}</b>
      <div v-if="result.isLeaking">
        服务器IP ({{ result.apiIp }}) 与 WebRTC公网IP ({{ result.webRtcPublicIp }}) 不一致，可能存在WebRTC泄露。
      </div>
      <div v-else>
        服务器与浏览器检测到的公网IP一致，网络无明显WebRTC泄露风险。
      </div>
    </div>

    <div class="map-row" v-if="result.geoLocation">
      <button class="map-btn" @click="showMap = true">
        <i class="fas fa-map-marker-alt"></i> 查看地理位置地图
      </button>
    </div>
    <MapLeafletModal
      v-if="showMap"
      :lat="result.geoLocation.lat"
      :lng="result.geoLocation.lng"
      :location="locationText"
      @close="showMap = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import MapLeafletModal from './MapLeafletModal.vue'
const props = defineProps<{ result: any }>()
const showMap = ref(false)
const locationText = computed(() => {
  const l = props.result.geoLocation
  if (!l) return '-'
  return [l.country, l.province, l.city, l.district, l.detail].filter(Boolean).join(' ')
})
</script>

<style scoped>
.privacy-check-result {
  max-width: 680px;
  margin: 0 auto 1.5rem auto;
  padding: 0 1rem;
}
.card-row {
  display: flex;
  gap: 1.2rem;
  justify-content: center;
  margin-bottom: 1.2rem;
  flex-wrap: wrap;
}
.result-card {
  flex: 1 1 180px;
  min-width: 160px;
  max-width: 340px;
  border-radius: 1em;
  padding: 1.25em 1.2em .9em 1.2em;
  box-shadow: 0 1.5px 10px #0001;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  font-size: 1.08em;
}
.card-title {
  font-weight: bold;
  margin-bottom: .45em;
  font-size: 1.06em;
  letter-spacing: .01em;
}
.card-api {
  box-shadow: 0 1.5px 10px #7bffaf70;
  border-left: 4px solid #15bc78;
}
.card-webrtc {
  box-shadow: 0 1.5px 10px #7bffaf70;
  border-left: 4px solid #2e92ec;
}
.leak-row {
  margin: 1.3em auto 1em auto;
  padding: .95em 1.1em;
  border-radius: .7em;
  font-size: 1.05em;
  box-shadow: 0 1.5px 10px #7bffaf70;
  color: #246080;
  text-align: center;
  max-width: 95vw;
}
.leak-row.is-danger {
  color: #da3849;
  border-left: 5px solid #eb2c2c;
}
.leak-row.is-success {
  color: #169147;
  border-left: 5px solid #31d47c;
}
.map-row {
  display: flex;
  justify-content: center;
  margin-top: 1.2em;
}
.map-btn {
  background: linear-gradient(93deg,#25e2ae 60%,#2695e5 100%);
  color: #fff;
  border: none;
  padding: .64em 1.2em;
  border-radius: 2em;
  font-size: 1.08em;
  font-weight: 500;
  cursor: pointer;
  box-shadow: 0 2px 10px #1fa19e30;
  transition: background .15s;
}
@media (max-width: 700px) {
  .card-row { flex-direction: column; align-items: center; gap: 1.1em; }
  .result-card { max-width: 95vw; width: 97vw; align-items: center; }
}
</style>

