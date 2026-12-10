export const SERVER_URL = process.env.NEXT_PUBLIC_API_URL || 'https://pbl-kampung-sanan-tempe-be-production.up.railway.app';
export const API_BASE_URL = `${SERVER_URL}/api`;

export function getFullImageUrl(imagePath?: string): string | undefined {
  if (!imagePath) return undefined;
  if (imagePath.startsWith('http') || imagePath.startsWith('blob:') || imagePath.startsWith('data:')) {
    return imagePath;
  }
  return `${SERVER_URL}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
}

export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('sanan_token');
}

export function setAuthToken(token: string) {
  localStorage.setItem('sanan_token', token);
  // Sync ke cookie agar Next.js middleware bisa baca
  document.cookie = `sanan_token=${token}; path=/; SameSite=Lax`;
}

export function removeAuthToken() {
  localStorage.removeItem('sanan_token');
  localStorage.removeItem('sanan_user');
  // Hapus cookie
  document.cookie = 'sanan_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax';
}

export function getStoredUser() {
  if (typeof window === 'undefined') return null;
  const user = localStorage.getItem('sanan_user');
  if (user) {
    try {
      return JSON.parse(user);
    } catch {
      return null;
    }
  }
  return null;
}

export function setStoredUser(user: any) {
  localStorage.setItem('sanan_user', JSON.stringify(user));
}

// Universal fetch helper with centralized error handling
async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAuthToken();
  const headers = new Headers(options.headers || {});

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  if (
    typeof FormData === 'undefined' ||
    !(options.body instanceof FormData)
  ) {
    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
  }

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw error;
    }

    throw new Error(
      'Tidak dapat terhubung ke server. Periksa koneksi internet atau coba beberapa saat lagi.'
    );
  }

  const responseText = await response.text();

  let data: any = {};

  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      data = {
        message: response.ok
          ? 'Server memberikan respons dengan format yang tidak valid.'
          : 'Server memberikan respons yang tidak dapat diproses.',
      };
    }
  }

  if (!response.ok) {
    const error: any = new Error(
      data.message ||
        `Terjadi kesalahan pada server (HTTP ${response.status}).`
    );

    error.status = response.status;
    error.errors = data.errors;

    // Handle expired or invalid authentication token.
    // Do not treat an incorrect login attempt as an expired session.
    if (
      response.status === 401 &&
      token &&
      endpoint !== '/auth/login' &&
      typeof window !== 'undefined'
    ) {
      removeAuthToken();

      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
    }

    throw error;
  }

  return data as T;
}


// API Services
export const api = {
  auth: {
    login: async (body: any) => {
      const res: any = await request('/auth/login', {
        method: 'POST',
        body: JSON.stringify(body),
      });
      if (res.token) {
        setAuthToken(res.token);
        if (res.user) setStoredUser(res.user);
      }
      return res;
    },
    register: (body: any) =>
      request('/auth/register', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    getMe: () => request('/auth/me'),
    logout: () => {
      removeAuthToken();
    },
  },

  dashboard: {
    getStats: () => request<{ success: boolean; data: any }>('/dashboard'),
  },

  stores: {
    getAll: (params?: {
      search?: string;
      status?: string;
      page?: number;
      perPage?: number;
    }) => {
      const query = new URLSearchParams();

      if (params?.search) query.append('search', params.search);
      if (params?.status && params.status !== 'Semua') {
        query.append('status', params.status);
      }

      query.append('page', String(params?.page ?? 1));
      query.append('perPage', String(params?.perPage ?? 10));

      return request<{
        success: boolean;
        data: any[];
        pagination: {
          currentPage: number;
          perPage: number;
          totalData: number;
          totalPages: number;
        };
      }>(`/stores?${query.toString()}`);
    },
    getById: (id: number | string) => request<{ success: boolean; data: any }>(`/stores/${id}`),
    create: (data: FormData | any) =>
      request<{ success: boolean; data: any }>('/stores', {
        method: 'POST',
        body: data instanceof FormData ? data : JSON.stringify(data),
      }),
    update: (id: number | string, data: FormData | any) =>
      request<{ success: boolean; data: any }>(`/stores/${id}`, {
        method: 'PUT',
        body: data instanceof FormData ? data : JSON.stringify(data),
      }),
    delete: (id: number | string) =>
      request<{ success: boolean; message: string }>(`/stores/${id}`, {
        method: 'DELETE',
      }),
  },

  products: {
    getAll: (params?: {
      search?: string;
      store_id?: number;
      status?: string;
      page?: number;
      perPage?: number;
    }) => {
      const query = new URLSearchParams();
      if (params?.search) query.append('search', params.search);
      if (params?.store_id) query.append('store_id', String(params.store_id));
      if (params?.status && params.status !== 'Semua') query.append('status', params.status);
      if (params?.page !== undefined) query.append('page', String(params.page));
      if (params?.perPage !== undefined) query.append('perPage', String(params.perPage));
      return request<{
        success: boolean;
        data: any[];
        pagination?: {
          currentPage: number;
          perPage: number;
          totalData: number;
          totalPages: number;
        };
      }>(`/products?${query.toString()}`);
    },
    getById: (id: number | string) => request<{ success: boolean; data: any }>(`/products/${id}`),
    getByStore: (storeId: number | string) =>
      request<{ success: boolean; data: any[] }>(`/stores/${storeId}/products`),
    create: (data: FormData | any) =>
      request<{ success: boolean; data: any }>('/products', {
        method: 'POST',
        body: data instanceof FormData ? data : JSON.stringify(data),
      }),
    update: (id: number | string, data: FormData | any) =>
      request<{ success: boolean; data: any }>(`/products/${id}`, {
        method: 'PUT',
        body: data instanceof FormData ? data : JSON.stringify(data),
      }),
    delete: (id: number | string) =>
      request<{ success: boolean; message: string }>(`/products/${id}`, {
        method: 'DELETE',
      }),
  },

  hampers: {
    getAll: (params?: {
      search?: string;
      status?: string;
      store_id?: number;
      page?: number;
      perPage?: number;
    }) => {
      const query = new URLSearchParams();
      if (params?.search) query.append('search', params.search);
      if (params?.status && params.status !== 'Semua') query.append('status', params.status);
      if (params?.store_id !== undefined) query.append('store_id', String(params.store_id));
      if (params?.page !== undefined) query.append('page', String(params.page));
      if (params?.perPage !== undefined) query.append('perPage', String(params.perPage));
      return request<{
        success: boolean;
        data: any[];
        pagination?: {
          currentPage: number;
          perPage: number;
          totalData: number;
          totalPages: number;
        };
      }>(`/hampers?${query.toString()}`);
    },
    getById: (id: number | string) => request<{ success: boolean; data: any }>(`/hampers/${id}`),
    create: (data: FormData | any) =>
      request<{ success: boolean; data: any }>('/hampers', {
        method: 'POST',
        body: data instanceof FormData ? data : JSON.stringify(data),
      }),
    update: (id: number | string, data: FormData | any) =>
      request<{ success: boolean; data: any }>(`/hampers/${id}`, {
        method: 'PUT',
        body: data instanceof FormData ? data : JSON.stringify(data),
      }),
    delete: (id: number | string) =>
      request<{ success: boolean; message: string }>(`/hampers/${id}`, {
        method: 'DELETE',
      }),
  },

  activity: {
    getAll: (page: number = 1, limit: number = 10) =>
      request<{ success: boolean; data: any[]; pagination: any }>(`/activity?page=${page}&limit=${limit}`),
  },
};
