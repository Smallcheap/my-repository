<template>
  <div class="box">
    <div class="level is-mobile">
      <div class="level-left">
        <div class="level-item">
          <h2 class="title is-4 glowing-text">我的IP信息</h2>
        </div>
      </div>
      <div class="level-right">
        <div class="level-item">
          <button
            class="button is-primary shodan-drilldown-btn"
            @click="emit('query-shodan', result.ip)"
            type="button"
          >
            <span class="icon"><i class="fas fa-search"></i></span>
            <span>使用Shodan查询</span>
          </button>
        </div>
      </div>
    </div>

    <div class="columns is-multiline content">
      <div class="column is-half"><strong>IP 地址:</strong> <code>{{ result.ip }}</code></div>
      <div class="column is-half"><strong>国家:</strong> {{ result.country }} ({{ result.country_code }})</div>
      <div class="column is-half"><strong>地区:</strong> {{ result.region }}</div>
      <div class="column is-half"><strong>城市:</strong> {{ result.city }}</div>
      <div class="column is-half"><strong>经纬度:</strong> {{ result.latitude }}, {{ result.longitude }}</div>
      <div class="column is-half"><strong>时区:</strong> {{ result.timezone }}</div>
      <div class="column is-full"><strong>ISP:</strong> {{ result.isp }}</div>
      <div class="column is-full"><strong>组织:</strong> {{ result.organization }} (ASN: {{ result.asn }})</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { GeoIpSbResult } from '../types';
defineProps<{ result: GeoIpSbResult }>();
const emit = defineEmits(['query-shodan']);
</script>

<style scoped>
.box { 
    background-color: #1a1a1a;
    border: 1px solid #444;
}
.content code { 
    background-color: #2e2e2e;
    color: #EAEAEA;
    padding: 0.2em 0.4em;
    border-radius: 4px;
}
.level-item .button {
    font-size: 0.9rem;
}
.content strong {
    color: #888;
    margin-right: 0.5rem;
}

/* 核心：按钮内部内容绝对水平居中 */
.shodan-drilldown-btn {
    display: flex !important;              /* 强制flex布局 */
    align-items: center;                   /* 垂直居中 */
    justify-content: center !important;    /* 水平居中 */
    min-width: 180px;                      /* 固定宽度，确保内容不会左右漂移 */
    gap: 0.5em;                            /* 图标和文字间距 */
    padding-left: 0.1em;
    padding-right: 1.2em;
    transition: all 0.3s ease;
    box-shadow: 0 4px 15px rgba(0, 209, 178, 0.1);
}
.shodan-drilldown-btn .icon {
    display: flex; align-items: center;    /* 保证图标居中 */
}
.shodan-drilldown-btn span {
    display: flex; align-items: center;    /* 保证文字不漂移 */
}

.shodan-drilldown-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(0, 209, 178, 0.2);
}
</style>

