export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

const BASE_URL = 'http://localhost:3000';

async function request<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem('token');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const data = isJson ? await response.json() : ({} as unknown as T);

  if (!response.ok) {
    const errorMessage = (data as any)?.error || response.statusText;
    throw new Error(errorMessage);
  }

  return data as T;
}

export const http = {
  get: <T>(url: string, init?: RequestInit) => request<T>(url, { method: 'GET', ...(init || {}) }),
  post: <T>(url: string, body?: unknown, init?: RequestInit) =>
    request<T>(url, {
      method: 'POST',
      body: body !== undefined ? JSON.stringify(body) : undefined,
      ...(init || {}),
    }),
};


