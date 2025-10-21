<template>
  <div class="search-container-transparent">
    <form @submit.prevent="onSearch">
      <div class="field has-addons search-bar-group is-justify-content-center">
        <div class="control is-expanded">
          <input 
            v-model.trim="localQuery"
            ref="searchInput"
            class="input is-medium search-bar-input"
            type="text"
            autocomplete="off"
            placeholder="输入IP/域名或Shodan语法"
            @keyup.enter="onSearch"
            :disabled="isLoading || isFetchingMyIp || isFetchingAccountInfo || isPrivacyChecking"
          />
        </div>
        <div class="control">
          <button 
            class="button is-medium search-btn"
            :class="{ 'is-loading': isLoading }"
            :disabled="isLoading || isFetchingMyIp || isFetchingAccountInfo || isPrivacyChecking"
            type="submit"
          >
            <span class="icon is-small search-btn-icon">
              <svg width="1.2em" height="1.2em" viewBox="0 0 24 24" fill="none">
                <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2"/>
                <path d="M21 21l-3.5-3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </span>
            <span class="search-btn-text">搜索</span>
          </button>
        </div>
      </div>
      <transition name="fade">
        <div v-if="searchError" class="help is-danger mt-1">{{ searchError }}</div>
      </transition>
    </form>

    <div class="field is-grouped is-grouped-multiline mt-4 quick-actions is-justify-content-center">
      <div class="control">
        <button 
          class="button is-small is-info is-light quick-btn"
          :class="{ 'is-loading': isFetchingMyIp }"
          :disabled="isLoading || isFetchingMyIp || isFetchingAccountInfo || isPrivacyChecking"
          @click="emit('fetch-my-ip')"
        >
          <span class="icon is-small">
            <svg width="1.2em" height="1.2em" viewBox="0 0 24 24" fill="none">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <circle cx="12" cy="10" r="3" stroke="currentColor" stroke-width="2"/>
            </svg>
          </span>
          <span class="quick-btn-text">查询我的IP</span>
        </button>
      </div>
      <div class="control">
        <button 
          class="button is-small is-info is-light quick-btn"
          :class="{ 'is-loading': isFetchingAccountInfo }"
          :disabled="isLoading || isFetchingMyIp || isFetchingAccountInfo || isPrivacyChecking"
          @click="emit('fetch-account-info')">
          <span class="icon is-small">
            <svg width="1.2em" height="1.2em" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="2"/>
              <path d="M4 20c0-3.3 3.6-6 8-6s8 2.7 8 6" stroke="currentColor" stroke-width="2"/>
            </svg>
          </span>
          <span class="quick-btn-text">账户信息</span>
        </button>
      </div>
      <div class="control">
        <button 
          class="button is-small is-danger is-light quick-btn"
          :class="{ 'is-loading': isPrivacyChecking }"
          :disabled="isLoading || isFetchingMyIp || isFetchingAccountInfo || isPrivacyChecking"
          @click="emit('run-privacy-check')">
          <span class="icon is-small">
            <svg width="1.2em" height="1.2em" viewBox="0 0 24 24" fill="none">
              <path d="M12 22c5-4 8-7.5 8-11.5a8 8 0 1 0-16 0c0 4 3 7.5 8 11.5z" stroke="currentColor" stroke-width="2"/>
              <circle cx="12" cy="11" r="3" stroke="currentColor" stroke-width="2"/>
            </svg>
          </span>
          <span class="quick-btn-text">IP隐私检测</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick } from 'vue';

defineProps<{
  isLoading: boolean,
  isFetchingMyIp: boolean,
  isFetchingAccountInfo: boolean,
  isPrivacyChecking: boolean,
}>();

const emit = defineEmits(['perform-search', 'fetch-my-ip', 'fetch-account-info', 'run-privacy-check']);

const localQuery = ref('');
const searchError = ref('');
const searchInput = ref<HTMLInputElement | null>(null);

function onSearch() {
  if (!localQuery.value) {
    searchError.value = '请输入IP、域名或Shodan语法';
    nextTick(() => searchInput.value?.focus());
    return;
  }

  searchError.value = '';
  emit('perform-search', { query: localQuery.value });

  (document.activeElement as HTMLElement)?.blur();
}
</script>

<style scoped>
.search-container-transparent {
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 0 0.5rem 0;
  width: 100%;
  justify-content: center;
}
form, .field, .search-bar-group, .quick-actions {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.search-bar-group {
  flex-direction: row;
  justify-content: center;
  width: 100%;
  max-width: 580px;
}
.search-bar-input {
  background: rgba(255,255,255,0.09);
  color: #fff;
  border: none;
  border-radius: 2.3em !important;
  padding: 1em 1.5em;
  font-size: 1.16rem;
  text-align: center;
  box-shadow: 0 2px 10px 0 rgba(33,150,243,0.05);
  transition: border 0.2s, background 0.2s, box-shadow 0.18s;
  outline: none;
}
.search-bar-input:focus {
  background: rgba(255,255,255,0.16);
  color: #e9f6ff;
  box-shadow: 0 0 0 2.5px #6be1fd88;
}
.search-btn {
  background: linear-gradient(90deg, #27e0ff 10%, #38a1ff 90%) !important;
  color: #fff !important;
  border: none !important;
  border-radius: 2.1em !important;
  font-weight: 500 !important;
  font-size: 1.08rem !important;
  letter-spacing: 0.04em;
  padding: 0.8em 1.7em !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 0.4em !important;
  min-width: 120px !important;
  min-height: 2.7em !important;
  box-shadow: 0 3px 14px 0 rgba(60,190,250,0.12) !important;
  text-align: center !important;
  transition: background 0.16s, box-shadow 0.16s, transform 0.11s;
  cursor: pointer;
}
.search-btn:focus,
.search-btn:hover {
  background: linear-gradient(90deg, #33fff3 5%, #3ca5f8 95%) !important;
  box-shadow: 0 6px 18px 0 rgba(60,190,250,0.16) !important;
  outline: none !important;
  transform: translateY(-2px) scale(1.035);
}
.search-btn:active {
  transform: scale(0.98);
}
.search-btn .search-btn-icon,
.search-btn-text {
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  height: 1.2em;
  font-size: 1.07em;
  line-height: 1.2;
}
.search-btn-text {
  padding-left: 0.2em;
  padding-right: 0.2em;
}
.quick-actions {
  flex-direction: row;
  gap: 1.1em;
  justify-content: center;
  width: 100%;
  margin-top: 1.5em;
}
.quick-btn {
  border-radius: 1.6em !important;
  background: rgba(255,255,255,0.08) !important;
  color: #2299c9 !important;
  padding: 0.57em 1.15em !important;
  box-shadow: 0 2px 8px 0 rgba(41,200,255,0.07) !important;
  border: none !important;
  font-weight: 500 !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 0.28em !important;
  min-width: 118px !important;
  min-height: 2.4em !important;
  font-size: 1em !important;
  text-align: center !important;
  transition: background 0.13s, box-shadow 0.16s, color 0.13s, transform 0.11s;
}
.quick-btn-text {
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
}
.quick-btn .icon {
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 1.25em !important;
  height: 1.25em !important;
  font-size: 1.14em !important;
}
.quick-btn:hover, .quick-btn:focus {
  background: rgba(80,230,255,0.17) !important;
  color: #008bcd !important;
  box-shadow: 0 6px 16px 0 rgba(80,230,255,0.14) !important;
  outline: none !important;
}
.quick-btn:active {
  transform: scale(0.98);
}
input, button, .help {
  text-align: center !important;
}
.help.is-danger {
  font-size: 1em;
  margin-top: 0.5em;
  letter-spacing: 0.01em;
  color: #fe6d6a;
}
.fade-enter-active, .fade-leave-active { transition: opacity .25s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
@media screen and (max-width: 768px) {
  .search-bar-group {
    flex-direction: column;
    max-width: 98vw;
  }
  .search-bar-input, .search-btn {
    width: 100% !important;
    min-width: unset !important;
    margin-left: 0 !important;
    margin-bottom: 0.7em;
  }
  .quick-actions {
    flex-direction: row !important;
    flex-wrap: wrap !important;
    gap: 0.3em !important;
    width: 100%;
    justify-content: center !important;
  }
  .quick-btn {
    min-width: 76px !important;
    max-width: 30vw !important;
    font-size: 0.96em !important;
    margin-bottom: 0.3em !important;
  }
  .quick-btn .icon {
    width: 1.05em !important;
    height: 1.05em !important;
    font-size: 1em !important;
  }
}
</style>
