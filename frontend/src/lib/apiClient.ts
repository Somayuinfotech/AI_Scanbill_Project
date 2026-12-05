import { ApiResponse } from '../types/api.types.js';
import { tokenStorage } from '../services/tokenStorage.js';

export const UNAUTHORIZED_EVENT = 'billscan:unauthorized';

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
    public details?: { field: string; message: string }[]
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

import { getBaseUrl } from './urls.js';

class ApiClient {
  private baseUrl: string = getBaseUrl();

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = tokenStorage.get();
    const headers = new Headers(options.headers || {});

    if (token && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
    }

    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers,
        credentials: 'same-origin',
      });
    } catch {
      throw new ApiError('Unable to reach the server. Please check your connection.', 0, 'NETWORK_ERROR');
    }

    let data: ApiResponse<T>;
    try {
      data = await response.json();
    } catch {
      throw new ApiError(`Request failed with status ${response.status}`, response.status);
    }

    if (!response.ok || !data.success) {
      // A rejected token on an authenticated call means the session is gone.
      if (response.status === 401 && token) {
        window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
      }
      throw new ApiError(
        data?.error?.message || `Request failed (${response.status})`,
        response.status,
        data?.error?.code,
        data?.error?.details
      );
    }

    return data.data as T;
  }

  // For binary downloads: success is a file, while failures still use the JSON error shape.
  async download(endpoint: string): Promise<{ blob: Blob; fileName: string | null }> {
    const token = tokenStorage.get();
    const headers = new Headers();
    if (token) headers.set('Authorization', `Bearer ${token}`);

    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}${endpoint}`, { headers, credentials: 'same-origin' });
    } catch {
      throw new ApiError('Unable to reach the server. Please check your connection.', 0, 'NETWORK_ERROR');
    }

    if (!response.ok) {
      if (response.status === 401 && token) {
        window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
      }
      const data: ApiResponse<unknown> | null = await response.json().catch(() => null);
      throw new ApiError(
        data?.error?.message || `Request failed (${response.status})`,
        response.status,
        data?.error?.code,
        data?.error?.details
      );
    }

    const disposition = response.headers.get('Content-Disposition') || '';
    const fileName = /filename="?([^";]+)"?/i.exec(disposition)?.[1] ?? null;
    return { blob: await response.blob(), fileName };
  }

  get<T>(endpoint: string, params?: Record<string, any>): Promise<T> {
    let url = endpoint;
    if (params) {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== '') {
          searchParams.append(key, String(val));
        }
      });
      const qs = searchParams.toString();
      if (qs) url += `?${qs}`;
    }
    return this.request<T>(url, { method: 'GET' });
  }

  post<T>(endpoint: string, body?: any): Promise<T> {
    const isFormData = body instanceof FormData;
    return this.request<T>(endpoint, {
      method: 'POST',
      body: isFormData ? body : JSON.stringify(body),
    });
  }

  put<T>(endpoint: string, body?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  patch<T>(endpoint: string, body?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  }

  delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

export const apiClient = new ApiClient();
