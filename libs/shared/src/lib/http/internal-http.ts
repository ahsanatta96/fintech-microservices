import {
  BadGatewayException,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { isApiResponse } from '../response';

export interface InternalServiceConfig {
  /** Human readable name used in error messages, e.g. "User Service". */
  serviceName: string;
  /** Base URL including the /api prefix, e.g. http://localhost:3001/api */
  baseUrl: string;
  /** Per-request timeout. Defaults to INTERNAL_HTTP_TIMEOUT_MS or 3000. */
  timeoutMs?: number;
}

const logger = new Logger('InternalHttp');

export function getInternalTimeoutMs(): number {
  const value = Number(process.env.INTERNAL_HTTP_TIMEOUT_MS);
  return Number.isFinite(value) && value > 0 ? value : 3000;
}

/**
 * GET a JSON resource from another service.
 *
 * - 2xx: returns the body, unwrapped from the { success, data } envelope.
 * - 404: returns null, so the caller decides what "not found" means.
 * - timeout or connection failure: throws 503 naming the service.
 * - any other status: throws 502 naming the service.
 */
export async function internalGet<T>(
  config: InternalServiceConfig,
  path: string,
): Promise<T | null> {
  const timeoutMs = config.timeoutMs ?? getInternalTimeoutMs();
  const url = `${config.baseUrl}${path}`;

  let response: Response;
  try {
    response = await fetch(url, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === 'TimeoutError';
    logger.error(
      `GET ${url} failed: ${timedOut ? `timeout after ${timeoutMs}ms` : String(error)}`,
    );
    throw new ServiceUnavailableException(
      timedOut
        ? `${config.serviceName} did not respond within ${timeoutMs}ms`
        : `${config.serviceName} is unavailable`,
    );
  }

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    logger.error(`GET ${url} returned ${response.status}`);
    throw new BadGatewayException(
      `${config.serviceName} returned an unexpected error (${response.status})`,
    );
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new BadGatewayException(`${config.serviceName} returned invalid JSON`);
  }

  return (isApiResponse(body) ? body.data : body) as T;
}
