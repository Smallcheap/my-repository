import { ref, computed } from 'vue';

// 在模块作用域创建响应式引用，使其在整个应用中作为单例状态
const token = ref(localStorage.getItem('authToken'));

/**
 * 一个用于管理认证状态和逻辑的 Vue Composable.
 */
export function useAuth() {
  const isAuthenticated = computed(() => !!token.value);
  const isLoading = ref(false);
  const error = ref('');

  /**
   * 使用密码登录并获取 JWT.
   * @param password - 用户输入的密码.
   * @returns 是否登录成功.
   */
  async function login(password: string): Promise<boolean> {
    isLoading.value = true;
    error.value = '';

    // 根据环境变量智能设置 API 基础路径
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

    try {
      const response = await fetch(`${API_BASE_URL}/api/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || '登录失败，请检查密码。');
      }

      // 登录成功，存储 token
      token.value = data.token;
      localStorage.setItem('authToken', data.token);
      return true;

    } catch (e: any) {
      error.value = e.message;
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * 登出并清除认证状态.
   */
  function logout() {
    token.value = null;
    localStorage.removeItem('authToken');
    // 重新加载页面是清空所有状态并返回登录页的最简单可靠的方式
    window.location.reload();
  }

  return {
    token,
    isAuthenticated,
    isLoading,
    error,
    login,
    logout,
  };
}
