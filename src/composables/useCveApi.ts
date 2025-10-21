import { ref } from 'vue';

// =================================================================
// 1. 完整的 API 响应类型定义
// =================================================================
interface CveMetadata {
  cveId: string;
  datePublished: string;
}

interface Description {
  value: string;
  lang: string;
}

interface ProblemTypeDesc {
  description: string;
  lang: string;
}

interface ProblemType {
  descriptions: ProblemTypeDesc[];
}

interface CvssV3_1 {
  baseScore: number;
  baseSeverity: string;
  vectorString: string;
}

interface Metric {
  cvssV3_1: CvssV3_1;
}

interface Version {
    version: string;
    versionType: string;
    lessThanOrEqual?: string;
}

interface Affected {
    vendor: string;
    product: string;
    versions: Version[];
}

interface Reference {
  url: string;
  name?: string;
  tags?: string[];
}

interface CnaContainer {
  descriptions: Description[];
  problemTypes: ProblemType[];
  metrics: Metric[];
  affected: Affected[];
  references: Reference[];
}

export interface CveApiResponse {
  cveMetadata: CveMetadata;
  containers: {
    cna: CnaContainer;
  };
}

// =================================================================
// 2. 模块级缓存
// =================================================================
const cache = new Map<string, CveApiResponse>();

/**
 * 一个可复用的 Vue Composable，用于获取、缓存和管理 CVE 数据。
 */
export function useCveApi() {
  const data = ref<CveApiResponse | null>(null);
  const loading = ref(false);
  const error = ref('');

  const token = import.meta.env.VITE_WHOIS_TOKEN as string;
  const API_BASE_URL = 'https://vip.520661.xyz/proxy/https://cve.circl.lu/api/cve/';

  const fetchCve = async (cveId: string) => {
    if (!cveId) {
      error.value = 'CVE ID 不能为空';
      return;
    }

    // 首先，重置状态以反映新的请求意图
    error.value = '';
    data.value = null;
    loading.value = true;

    // 检查缓存
    if (cache.has(cveId)) {
      const cachedData = cache.get(cveId)!;
      // 使用 requestAnimationFrame 确保平滑过渡
      requestAnimationFrame(() => {
        data.value = cachedData;
        loading.value = false;
      });
      return;
    }

    try {
      const resp = await fetch(`${API_BASE_URL}${cveId}`, {
        headers: { 'x-proxy-token': token }
      });

      if (!resp.ok) {
        throw new Error(`API 查询失败: ${resp.status} - ${resp.statusText}`);
      }
      
      const responseData: CveApiResponse = await resp.json();
      
      // 使用 requestAnimationFrame 优化渲染过渡
      requestAnimationFrame(() => {
        data.value = responseData;
        cache.set(cveId, responseData); // 将新数据存入缓存
        loading.value = false;
      });

    } catch (e: unknown) {
      if (e instanceof Error) {
        error.value = e.message;
      } else {
        error.value = '加载失败，发生未知错误';
      }
      // 确保在出错时也关闭加载状态
      loading.value = false; 
    }
  };

  return { data, loading, error, fetchCve };
}
