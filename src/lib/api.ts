import type { AuthResponse, Product, ProductInput, User } from '../types.ts';

function normalizeApiBase(rawValue?: string): string {
  const trimmed = (rawValue || '').trim();
  if (!trimmed) return '';
  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  const normalized = withProtocol.replace(/\/+$/, '').replace(/\/api$/i, '');

  // Evita apontar para localhost quando o site já está publicado na Vercel/nuvem
  if (typeof window !== 'undefined') {
    const pageHost = window.location.hostname;
    const isPageLocal =
      pageHost === 'localhost' || pageHost === '127.0.0.1';
    try {
      const targetHost = new URL(normalized).hostname;
      const isTargetLocal =
        targetHost === 'localhost' || targetHost === '127.0.0.1';
      if (!isPageLocal && isTargetLocal) {
        return '';
      }
    } catch {
      return '';
    }
  }

  return normalized;
}

const API_BASE = normalizeApiBase(import.meta.env.VITE_API_URL);
const TOKEN_KEY = 'kroma_auth_token';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignora erros de armazenamento em ambientes restritos
  }
}

export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs = 15000,
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } finally {
    window.clearTimeout(timer);
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const requestInit: RequestInit = {
    ...options,
    headers,
  };

  let response: Response | null = null;

  if (API_BASE) {
    try {
      const externalRes = await fetchWithTimeout(
        `${API_BASE}${endpoint}`,
        requestInit,
      );
      // Se o backend externo estiver fora do ar (502/503/504), tenta a API na mesma origem (/api)
      if (
        externalRes.status === 502 ||
        externalRes.status === 503 ||
        externalRes.status === 504
      ) {
        response = await fetchWithTimeout(endpoint, requestInit).catch(
          () => externalRes,
        );
      } else {
        response = externalRes;
      }
    } catch {
      // Se VITE_API_URL falhar por rede/CORS, faz fallback automático para /api na mesma origem
      try {
        response = await fetchWithTimeout(endpoint, requestInit);
      } catch {
        throw new Error(
          `Não foi possível conectar ao servidor da API (${API_BASE}). Verifique se o backend está online ou remova/corrija VITE_API_URL.`,
        );
      }
    }
  } else {
    try {
      response = await fetchWithTimeout(endpoint, requestInit);
    } catch {
      throw new Error(
        'Não foi possível conectar ao servidor da API. Verifique sua conexão com a internet e tente novamente.',
      );
    }
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(
      `O servidor respondeu em formato inesperado (${response.status}). Verifique se o backend da API está ativo.`,
    );
  }

  const data = (await response.json().catch(() => null)) as
    | ({ error?: string } & T)
    | null;

  if (!data) {
    throw new Error('Resposta JSON inválida recebida do servidor.');
  }

  if (!response.ok) {
    throw new Error(
      data.error || `Erro na requisição (${response.status}).`,
    );
  }

  return data;
}

export const api = {
  async login(email: string, password: string): Promise<AuthResponse> {
    return request<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  async register(
    name: string,
    email: string,
    password: string,
  ): Promise<AuthResponse> {
    return request<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
  },

  async me(): Promise<{ user: User }> {
    return request<{ user: User }>('/api/auth/me');
  },

  async listProducts(params?: {
    category?: string;
    search?: string;
    sort?: string;
  }): Promise<{ products: Product[] }> {
    const query = new URLSearchParams();
    if (params?.category && params.category !== 'Todas') {
      query.set('category', params.category);
    }
    if (params?.search) {
      query.set('search', params.search);
    }
    if (params?.sort) {
      query.set('sort', params.sort);
    }
    const qs = query.toString();
    return request<{ products: Product[] }>(
      `/api/products${qs ? `?${qs}` : ''}`,
    );
  },

  async createProduct(input: ProductInput): Promise<{ product: Product }> {
    return request<{ product: Product }>('/api/products', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async updateProduct(
    id: string,
    input: ProductInput,
  ): Promise<{ product: Product }> {
    return request<{ product: Product }>(`/api/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  },

  async deleteProduct(id: string): Promise<{ success: boolean }> {
    return request<{ success: boolean }>(`/api/products/${id}`, {
      method: 'DELETE',
    });
  },
};
