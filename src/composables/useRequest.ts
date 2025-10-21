import { ref, type Ref } from 'vue';

/**
 * 一个用于管理异步请求状态的 Vue Composable.
 * @returns 包含 data, isLoading, error 状态，以及一个执行异步操作的 execute 函数。
 */
export function useRequest<T>() {
  const data: Ref<T | null> = ref(null);
  const isLoading = ref(false);
  const error: Ref<string | null> = ref(null);

  /**
   * 执行一个异步 Promise，并自动管理加载和错误状态。
   * @param promise - 要执行的异步函数调用（例如，一个 API 请求）。
   */
  const execute = async (promise: Promise<T>): Promise<void> => {
    isLoading.value = true;
    error.value = null;
    // 在新请求开始时，可以选择清除上一次的数据
    // data.value = null; 

    try {
      // 等待传入的 Promise 完成，并将其结果赋值给 data
      data.value = await promise;
    } catch (e: any) {
      // 捕获任何错误，并存储错误信息
      console.error("Error in useRequest:", e);
      error.value = e.message || '发生未知错误。';
    } finally {
      // 无论成功或失败，最后都将加载状态设置为 false
      isLoading.value = false;
    }
  };

  return {
    data,
    isLoading,
    error,
    execute
  };
}
