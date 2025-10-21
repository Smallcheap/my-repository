<template>
  <div class="modal is-active">
    <div class="modal-background" @click="close"></div>
    <div class="modal-card">
      <header class="modal-card-head">
        <p class="modal-card-title">IP & 隐私泄露检测</p>
        <button class="delete" aria-label="close" @click="close"></button>
      </header>
      <section class="modal-card-body">
        <div v-if="!result">
          <p>正在检测中...</p>
        </div>
        <div v-else>
          <div class="panel is-info">
            <p class="panel-heading">
              <span class="icon"><i class="fas fa-server"></i></span>
              服务器视角 (API)
            </p>
            <div class="panel-block">
              <strong>IP 地址:</strong> <span class="tag is-info is-medium ml-2">{{ result.apiIp }}</span>
            </div>
            <div class="panel-block">
              <strong>地理位置:</strong>
              <span class="ml-2">
                {{ result.geoLocation?.country }} {{ result.geoLocation?.province }} {{ result.geoLocation?.city }}
              </span>
            </div>
          </div>
          
          <div class="panel is-warning">
            <p class="panel-heading">
              <span class="icon"><i class="fab fa-firefox-browser"></i></span>
              浏览器视角 (WebRTC)
            </p>
            <div class="panel-block">
              <strong>内网 IP:</strong> <span class="tag is-warning is-light ml-2">{{ result.webRtcLocalIp || '未检测到' }}</span>
            </div>
            <div class="panel-block">
              <strong>公网 IP:</strong> <span class="tag is-warning is-light ml-2">{{ result.webRtcPublicIp || '未检测到' }}</span>
            </div>
          </div>

          <div class="notification" :class="result.isLeaking ? 'is-danger' : 'is-success'">
            <h4 class="title is-4">{{ result.isLeaking ? '存在泄露风险' : 'IP一致，无泄露风险' }}</h4>
            <p v-if="result.isLeaking">
              服务器检测到的IP (<code>{{ result.apiIp }}</code>) 与浏览器通过WebRTC检测到的IP (<code>{{ result.webRtcPublicIp }}</code>) **不一致**。
              这通常意味着您可能正在使用VPN或代理，但您的真实IP地址通过WebRTC被泄露了。
            </p>
            <p v-else>
              服务器与浏览器检测到的公网IP一致，表明您的网络连接没有明显的WebRTC泄露风险。
            </p>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { PrivacyCheckResult } from '../types';

defineProps<{ result: PrivacyCheckResult | null }>();

//defineProps<{ result: PrivacyCheckData | null }>();
const emit = defineEmits(['close']);

function close() {
  emit('close');
}
</script>

<style scoped>
.panel-block {
  justify-content: space-between;
  background-color: #2c3548;
}
.modal-card {
    background-color: #1a1a1a;
}
.modal-card-head {
    background-color: #222324;
    border-bottom-color: #444;
}
.modal-card-title {
    color: #EAEAEA;
}
</style>
