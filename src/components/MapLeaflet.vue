<template>
  <div class="mapleaflet-wrapper">
    <div ref="mapRoot" class="mapleaflet-map"></div>
    <div v-if="location" class="mapleaflet-location">{{ location }}</div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// 修正 marker 图标路径（防止本地找不到）
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/images/marker-shadow.png'
})

const props = defineProps<{
  lat: number
  lng: number
  location?: string
  height?: number
  zoom?: number
  readonly?: boolean
}>()

const mapRoot = ref<HTMLDivElement | null>(null)
let map: L.Map | null = null
let marker: L.Marker | null = null

const defaultZoom = props.zoom ?? 13
//const height = props.height ?? 340

onMounted(() => {
  if (mapRoot.value) {
    map = L.map(mapRoot.value, {
      zoomControl: true,
      dragging: true,
      scrollWheelZoom: true,
      doubleClickZoom: true,
      boxZoom: true,
      keyboard: true,
      attributionControl: false,
    }).setView([props.lat, props.lng], defaultZoom)

    L.tileLayer('https://tile.openstreetmap.de/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map)

    marker = L.marker([props.lat, props.lng]).addTo(map)
    if (props.location) {
      marker.bindPopup(props.location).openPopup()
    }

    setTimeout(() => {
      map?.invalidateSize()
      map?.setView([props.lat, props.lng], defaultZoom)
    }, 100)
  }
})

onUnmounted(() => {
  map?.remove()
})

watch(() => [props.lat, props.lng], ([lat, lng]) => {
  if (map && marker) {
    map.setView([lat, lng], defaultZoom)
    marker.setLatLng([lat, lng])
  }
})
</script>

<style scoped>
.mapleaflet-wrapper {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.mapleaflet-map {
  width: 100%;
  max-width: 600px;
  min-width: 260px;
  height: 340px;
  border-radius: 12px;
  overflow: hidden;
  margin: 0 auto;
  box-shadow: 0 2px 22px #21ffd441;
}
.mapleaflet-location {
  margin-top: 8px;
  color: #53ffe8;
  font-size: 14px;
  text-align: center;
  word-break: break-all;
  font-family: inherit;
}
:global(.leaflet-container) {
  font-family: inherit;
  background: #242f37;
}
@media (max-width: 640px) {
  .mapleaflet-map { max-width: 99vw; min-width: 0; height: 220px; }
  .mapleaflet-location { font-size: 12px; }
}
</style>

