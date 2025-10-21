<template>
  <div class="box">
    <h2 class="title is-4 glowing-text">Shodan 账户信息</h2>
    <div class="columns is-centered">
      <div class="column is-half">
        <div class="box info-box">
          <p class="heading">剩余查询额度 (Query Credits)</p>
          <p class="title is-4 has-text-white">{{ result.query_credits.toLocaleString() }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { AccountInfoResult } from '../types';
defineProps<{ result: AccountInfoResult }>();
</script>

<style scoped>
.info-box {
  background-color: #2c3548; /* $tech-surface from your theme */
  text-align: center;
}
.heading {
  color: #8796b0; /* $tech-text-subtle from your theme */
}
</style>
