import { useAuth } from '../composables/useAuth';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

const WHOIS_TOKEN = import.meta.env.VITE_WHOIS_TOKEN;
if (!WHOIS_TOKEN) throw new Error("关键环境变量 VITE_WHOIS_TOKEN 未设置。");

type CacheKey = string;
type CacheValue = any;
interface CacheItem {
  timestamp: number;
  value: CacheValue;
}
const CACHE_TTL = 60 * 60 * 1000;
const localCache = new Map<CacheKey, CacheItem>();

function getCache(key: CacheKey): CacheValue | null {
  const item = localCache.get(key);
  if (!item) return null;
  if (Date.now() - item.timestamp > CACHE_TTL) {
    localCache.delete(key);
    return null;
  }
  return item.value;
}

function setCache(key: CacheKey, value: CacheValue) {
  localCache.set(key, { timestamp: Date.now(), value });
}

async function cacheFetch<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  const cached = getCache(key);
  if (cached) return Promise.resolve(cached);
  const data = await fetcher();
  setCache(key, data);
  return data;
}

async function authenticatedApiFetch(path: string, options: RequestInit = {}) {
  const { token, logout } = useAuth();

  if (!token.value) {
    logout();
    throw new Error('用户未认证，请求被中断。');
  }

  const defaultHeaders = {
    'Authorization': `Bearer ${token.value}`
  };

  const finalOptions = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    }
  };

  const response = await fetch(`${API_BASE_URL}${path}`, finalOptions);

  if (response.status === 401) {
    logout();
    throw new Error('认证已失效，请重新登录。');
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: `HTTP error! status: ${response.status}` }));
    throw new Error(errorData.error || '后端API请求失败。');
  }
  return response.json();
}

export async function getPublicIpFromClient(): Promise<string> {
  const cacheKey = 'public-ip-client';
  return cacheFetch(cacheKey, async () => {
    const data = await authenticatedApiFetch('/myip');
    if (data && data.ip) return data.ip;
    throw new Error('无法从后端获取公网IP。');
  });
}

export async function getGeoIpFromSb(ip: string) {
  const API = "https://vip.520661.xyz/api/proxy/?url=https://api.ip.sb/geoip/";
  const url = `${API}${encodeURIComponent(ip)}`;
  const response = await fetch(url, {
    headers: {
      "x-proxy-token": WHOIS_TOKEN
    }
  });
  if (!response.ok) throw new Error(`无法获取地理位置信息 (状态: ${response.status})`);
  return response.json();
}

export async function searchShodan(query: string, page: number = 1) {
  const cacheKey = `shodan:${query}:${page}`;
  return cacheFetch(cacheKey, () => {
    const params = new URLSearchParams({ q: query, page: String(page) });
    return authenticatedApiFetch(`/search?${params.toString()}`);
  });
}

export async function queryByIp(ip: string) {
  const cacheKey = `ip:${ip}`;
  return cacheFetch(cacheKey, () => authenticatedApiFetch(`/shodan/host/${encodeURIComponent(ip)}`));
}

export async function queryByDomain(domain: string) {
  const cacheKey = `domain:${domain}`;
  return cacheFetch(cacheKey, () => authenticatedApiFetch(`/domain/${encodeURIComponent(domain)}`));
}

export async function getAccountInfo() {
  const cacheKey = 'accountInfo';
  return cacheFetch(cacheKey, () => authenticatedApiFetch('/info'));
}

export async function getMyIpFromServer() {
  const cacheKey = 'myIp-server';
  return cacheFetch(cacheKey, () => authenticatedApiFetch('/myip'));
}

export async function getGeoIpInfo(ip: string) {
  const cacheKey = `geoip:${ip}`;
  return cacheFetch(cacheKey, () =>
    authenticatedApiFetch('/ipinfo', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ip }),
    })
  );
}
