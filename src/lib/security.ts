import type { ApiError, ApiSuccess } from '../types/domain.js';

export function sanitizeHref(url: string | undefined): string {
  if (!url) return '#';
  const trimmed = url.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '#';
  }
  return '#';
}

export function sanitizePlainText(input: string): string {
  return input.replace(/[<>]/g, '').trim();
}

export function createSuccessResponse<T>(data: T, requestId: string): ApiSuccess<T> {
  return {
    ok: true,
    data,
    requestId,
  };
}

export function createErrorResponse(
  code: string,
  message: string,
  requestId: string,
  details?: unknown
): ApiError {
  return {
    ok: false,
    error: {
      code,
      message,
      ...(details !== undefined ? { details } : {}),
    },
    requestId,
  };
}

export function sanitizeServerError(err: unknown): { code: string; message: string; status: number } {
  if (err && typeof err === 'object' && 'status' in err && 'code' in err && 'publicMessage' in err) {
    const typed = err as { status: number; code: string; publicMessage: string };
    return {
      status: typed.status,
      code: typed.code,
      message: typed.publicMessage,
    };
  }
  return {
    status: 500,
    code: 'INTERNAL_ERROR',
    message: 'An unexpected server error occurred. Please try again later.',
  };
}
