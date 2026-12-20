import { ApiError, ApiResponse } from './api-response.types';

export function isApiResponse(value: unknown): value is ApiResponse {
  return (
    typeof value === 'object' &&
    value !== null &&
    'success' in value &&
    'data' in value &&
    'error' in value
  );
}

export function successResponse<T>(
  data: T,
  meta?: Record<string, unknown>,
): ApiResponse<T> {
  return {
    success: true,
    data,
    error: null,
    ...(meta ? { meta } : {}),
    timestamp: new Date().toISOString(),
  };
}

export function errorResponse(
  code: string,
  message: string,
  details?: unknown,
): ApiResponse<null> {
  const error: ApiError = { code, message };

  if (details !== undefined) {
    error.details = details;
  }

  return {
    success: false,
    data: null,
    error,
    timestamp: new Date().toISOString(),
  };
}

export const HTTP_ERROR_CODES: Record<number, string> = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  422: 'UNPROCESSABLE_ENTITY',
  429: 'TOO_MANY_REQUESTS',
  500: 'INTERNAL_SERVER_ERROR',
};

export function httpStatusToErrorCode(status: number): string {
  return HTTP_ERROR_CODES[status] ?? 'HTTP_ERROR';
}
