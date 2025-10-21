<template>
  <div class="login-container" @contextmenu.prevent>
    <div id="login-form-container" class="login-box box">
      <div class="has-text-centered mb-5">
        <font-awesome-icon :icon="['fas', 'server']" size="3x" class="brand-icon" />
      </div>
      <h1 class="title has-text-centered">
        安全访问
      </h1>
      <p class="subtitle is-6 has-text-centered">
        请输入访问密码以继续
      </p>
      
      <div class="field">
        <div class="control has-icons-left">
          <input
            class="input is-medium"
            type="password"
            placeholder="Password"
            v-model="password"
            @keyup.enter="handleLogin"
            :disabled="isLoading || isLockedOut"
            required
            minlength="6"
            maxlength="36"
          />
          <span class="icon is-left">
            <font-awesome-icon :icon="['fas', 'lock']" />
          </span>
        </div>
      </div>

      <div class="field">
        <button
          class="button is-custom-login is-fullwidth is-medium"
          @click="handleLogin"
          :disabled="isLoading || isLockedOut"
        >
          <span v-if="isLoading">
            <font-awesome-icon icon="fa-solid fa-spinner" spin />
            &nbsp; 授权中...
          </span>
          <span v-else>
            授 权
          </span>
        </button>
      </div>

      <transition name="fade">
        <p v-if="error" class="message-box error-message">
          {{ error }}
        </p>
      </transition>
      
      <transition name="fade">
        <p v-if="isLockedOut" class="message-box lockout-message">
          尝试次数过多，请在 {{ lockoutTime }} 秒后重试。
        </p>
      </transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue';
import { useAuth } from '../composables/useAuth';

// 【已恢复】定义主题数组和当前主题变量
const themes = ['theme-purple-sky', 'theme-deep-ocean', 'theme-sunrise'];
const activeTheme = ref('');

const LOCKOUT_DURATION_MS = 60 * 1000;
const MAX_FAILURES = 10;
const FAILURES_WINDOW_MS = 60 * 1000;
const LOGIN_FAILURES_KEY = 'login_failures';
const LOCKOUT_UNTIL_KEY = 'lockout_until';

const password = ref('');
const { login, isLoading, error } = useAuth();
const lockoutTime = ref(0);
const isLockedOut = computed(() => lockoutTime.value > 0);
let countdownInterval: number | undefined;

const checkLockoutStatus = () => {
  const lockoutUntil = parseInt(localStorage.getItem(LOCKOUT_UNTIL_KEY) || '0', 10);
  const now = Date.now();
  if (lockoutUntil > now) {
    const remainingMs = lockoutUntil - now;
    lockoutTime.value = Math.ceil(remainingMs / 1000);
    startCountdown();
  }
};

const startCountdown = () => {
  if (countdownInterval) clearInterval(countdownInterval);
  countdownInterval = window.setInterval(() => {
    if (lockoutTime.value > 0) {
      lockoutTime.value--;
    } else {
      clearInterval(countdownInterval);
    }
  }, 1000);
};

onMounted(() => {
  // 【已恢复】在组件挂载时，随机选择并应用背景主题
  const randomIndex = Math.floor(Math.random() * themes.length);
  activeTheme.value = themes[randomIndex];
  document.body.classList.add('login-bg-base', activeTheme.value);
  
  // 保留原有的锁定状态检查
  checkLockoutStatus();
});

onUnmounted(() => {
  // 【已恢复】在组件卸载时，清理背景主题类
  document.body.classList.remove('login-bg-base', activeTheme.value);
  
  // 保留原有的定时器清理
  if (countdownInterval) clearInterval(countdownInterval);
});

async function handleLogin() {
  if (isLoading.value || isLockedOut.value) return;
  const pass = password.value.trim();
  error.value = '';
  if (!pass) {
    error.value = '密码不能为空。';
    return;
  }
  if (pass.length < 6) {
    error.value = '密码长度不能少于6位。';
    return;
  }
  if (pass.length > 36) {
    error.value = '密码长度不能超过36位。';
    return;
  }
  const success = await login(pass);
  if (success) {
    localStorage.removeItem(LOGIN_FAILURES_KEY);
    localStorage.removeItem(LOCKOUT_UNTIL_KEY);
  } else {
    handleFailure();
  }
}

function handleFailure() {
  const now = Date.now();
  let failures: number[] = JSON.parse(localStorage.getItem(LOGIN_FAILURES_KEY) || '[]');
  failures.push(now);
  failures = failures.filter(timestamp => now - timestamp < FAILURES_WINDOW_MS);
  localStorage.setItem(LOGIN_FAILURES_KEY, JSON.stringify(failures));
  if (failures.length >= MAX_FAILURES) {
    const lockoutUntil = now + LOCKOUT_DURATION_MS;
    localStorage.setItem(LOCKOUT_UNTIL_KEY, String(lockoutUntil));
    error.value = '';
    checkLockoutStatus();
  }
}
</script>

<style scoped>
#login-form-container {
  width: 100%;
  max-width: 400px;
  padding: 2.5rem;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(15px);
  -webkit-backdrop-filter: blur(15px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 16px;
  box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.37);
}
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100vw;
  height: 100vh;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 10;
  overflow: hidden;
  background-color: transparent;
}
#login-form-container .brand-icon {
  color: #fff;
  filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.25));
}
#login-form-container .title {
  color: #f5f5f5 !important;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}
#login-form-container .subtitle {
  color: #d1d1d1 !important;
}
#login-form-container .input {
  background-color: rgba(255, 255, 255, 0.25);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: #f5f5f5;
  font-weight: 500;
  transition: all 0.3s ease;
  border-radius: 8px;
}
#login-form-container .input:focus {
  outline: none;
  background-color: rgba(255, 255, 255, 0.4);
  border-color: #e0c3fc;
  box-shadow: 0 0 0 0.125em rgba(224, 195, 252, 0.35);
}
#login-form-container .icon {
  color: rgba(245, 245, 245, 0.4);
}
#login-form-container .input:focus ~ .icon {
  color: #e0c3fc;
}
.button.is-custom-login {
  font-weight: bold;
  letter-spacing: 1px;
  border-radius: 8px;
  border: none;
  background-color: rgba(255, 255, 255, 0.9);
  color: hsl(271, 76%, 53%);
  transition: all 0.2s ease-in-out;
}
.button.is-custom-login:hover:not([disabled]) {
  transform: translateY(-3px) scale(1.02);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
  background-color: #ffffff;
  color: hsl(271, 80%, 55%);
}
.button.is-custom-login:active:not([disabled]) {
  transform: translateY(-1px) scale(1);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
  background-color: rgba(245, 245, 245, 1);
}
.button.is-custom-login:disabled {
  background-color: rgba(106, 108, 143, 0.4);
  color: rgba(255, 255, 255, 0.5);
  border-color: transparent;
  box-shadow: none;
  transform: none;
  cursor: not-allowed;
}
.message-box {
  margin-top: 0.75rem;
  padding: 0.75rem 1rem;
  border-radius: 4px;
  font-weight: 500;
  color: #fff;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.2);
  text-align: center;
}
.error-message {
  background-color: hsla(348, 100%, 61%, 0.2);
  border-left: 4px solid hsl(348, 86%, 61%);
}
.lockout-message {
  background-color: hsla(48, 100%, 67%, 0.2);
  border-left: 4px solid hsl(48, 100%, 67%);
}
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
@media (max-width: 768px) {
  #login-form-container {
    padding: 2rem;
    margin: 0 1rem;
  }
}
</style>

