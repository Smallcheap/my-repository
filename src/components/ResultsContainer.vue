<template>
  <div class="results-wrapper mt-4">
    <Transition name="fade" mode="out-in">
      <LoadingSpinner v-if="isLoading" />
    </Transition>
    <Transition name="fade">
      <ErrorMessage v-if="error" :message="error" @clear="$emit('clear-error')" />
    </Transition>
    <Transition name="fade" mode="out-in">
      <div v-if="!isLoading && !error">
        <div v-if="results">
          <ShodanResultDisplay 
            v-if="'matches' in results" 
            :result="results" 
            :currentPage="currentPage"
            @page-change="$emit('page-change', $event)"
            @query-ip="$emit('query-ip', $event)" 
            @perform-search="$emit('perform-search', $event)"
          />
          <IpResultDisplay 
            v-else-if="'basicInfo' in results" 
            :result="results" 
          />
          <AccountInfoDisplay 
            v-else-if="'query_credits' in results" 
            :result="results" 
          />
          <DomainResultDisplay 
            v-else-if="'subdomains' in results" 
            :result="results"
            @query-ip="$emit('query-ip', $event)" 
          />
          <GeoIpDisplay 
            v-else-if="'asn_organization' in results"
            :result="results"
            @query-shodan="$emit('query-shodan', $event)"
          />
          <PrivacyCheckDisplay 
            v-else-if="'isLeaking' in results" 
            :result="results" 
          />
          <div 
            v-else-if="isEmptyResults(results)" 
            class="box has-text-centered">
            <p class="has-text-grey">未找到与查询匹配的结果。</p>
          </div>
        </div>
        <WelcomePlaceholder v-else />
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import LoadingSpinner from './LoadingSpinner.vue';
import ErrorMessage from './ErrorMessage.vue';
import IpResultDisplay from './IpResultDisplay.vue';
import ShodanResultDisplay from './ShodanResultDisplay.vue';
import AccountInfoDisplay from './AccountInfoDisplay.vue';
import DomainResultDisplay from './DomainResultDisplay.vue';
import GeoIpDisplay from './GeoIpDisplay.vue';
import PrivacyCheckDisplay from './PrivacyCheckDisplay.vue';
import WelcomePlaceholder from './WelcomePlaceholder.vue';
import type { AccountInfoResult, IpQueryResult, ShodanSearchResult, DomainQueryResult, PrivacyCheckResult, GeoIpSbResult } from '../types';

defineProps<{
  isLoading: boolean;
  error: string | null;
  results: AccountInfoResult | IpQueryResult | ShodanSearchResult | DomainQueryResult | PrivacyCheckResult | GeoIpSbResult | null;
  currentPage: number;
}>();

defineEmits(['clear-error', 'page-change', 'query-ip', 'query-shodan', 'perform-search']);

function isEmptyResults(results: any) {
  if (!results) return false;
  if ('total' in results && results.total === 0) return true;
  if ('data' in results && Array.isArray(results.data) && results.data.length === 0) return true;
  return false;
}
</script>

<style scoped>
.results-wrapper {
  position: relative;
  min-height: 300px;
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

