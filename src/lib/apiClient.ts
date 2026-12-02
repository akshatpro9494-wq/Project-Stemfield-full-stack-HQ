import type { ApiResponse } from '../types/domain';

export async function apiRequest<T>(
  url: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const headers = new Headers(options.headers);
  headers.set('X-Requested-With', 'Stemfield-Client');
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  try {
    return (await res.json()) as ApiResponse<T>;
  } catch {
    return {
      ok: false,
      error: {
        code: 'INVALID_RESPONSE',
        message: `Unexpected server response (${res.status}).`,
      },
      requestId: 'client-parse-error',
    };
  }
}
