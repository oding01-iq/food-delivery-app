import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ApiErrorBody, ApiErrorCode } from './types';

const BASE_URL = (process.env.EXPO_PUBLIC_API_BASE_URL ?? '').replace(/\/$/, '');
const TIMEOUT_MS = 15_000;
const MAX_ATTEMPTS = 3; // 1 try + 2 retries
const CACHE_PREFIX = 'api.cache:';
const CLIENT_VERSION = '1.0.0';

export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly status: number;
  readonly details?: unknown;

  constructor(code: ApiErrorCode, message: string, status = 0, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.details = details;
  }

  get isOffline(): boolean {
    return this.code === 'NETWORK_ERROR' || this.code === 'TIMEOUT';
  }
}

let getToken: () => Promise<string | null> = async () => null;
let onUnauthorized: (() => void) | null = null;

export function setTokenProvider(fn: () => Promise<string | null>): void {
  getToken = fn;
}

export function setUnauthorizedHandler(fn: () => void): void {
  onUnauthorized = fn;
}

type Method = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

export interface RequestOptions {
  method?: Method;
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined>;
  /** GET only: how long a cached response stays usable when the network is gone. */
  cacheTtlMs?: number;
  /** Set false for calls that must never repeat (e.g. accept an order). */
  retry?: boolean;
  idempotencyKey?: string;
}

function buildUrl(path: string, query?: RequestOptions['query']): string {
  const url = `${BASE_URL}${path}`;
  if (!query) return url;
  const params = Object.entries(query)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`);
  return params.length ? `${url}?${params.join('&')}` : url;
}

function cacheKey(path: string, query?: RequestOptions['query']): string {
  return `${CACHE_PREFIX}${path}?${JSON.stringify(query ?? {})}`;
}

async function readCache<T>(key: string, ttlMs: number): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { at: number; value: T };
    if (Date.now() - parsed.at > ttlMs) return null;
    return parsed.value;
  } catch {
    return null;
  }
}

async function writeCache<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify({ at: Date.now(), value }));
  } catch {
    // cache is best effort and must never block a successful request
  }
}

function backoff(attempt: number): Promise<void> {
  const base = 300 * 2 ** (attempt - 1);
  const jitter = Math.random() * 150;
  return new Promise((resolve) => setTimeout(resolve, base + jitter));
}

function isRetryableStatus(status: number): boolean {
  return status === 408 || status === 429 || status >= 500;
}

async function parseError(res: Response): Promise<ApiError> {
  let code: ApiErrorCode = res.status === 401 ? 'UNAUTHORIZED' : 'INTERNAL';
  let message = `Request failed (${res.status})`;
  let details: unknown;
  try {
    const body = (await res.json()) as ApiErrorBody;
    if (body?.error?.code) code = body.error.code;
    if (body?.error?.message) message = body.error.message;
    details = body?.error?.details;
  } catch {
    // keep defaults when the body is not JSON
  }
  return new ApiError(code, message, res.status, details);
}

async function once<T>(path: string, opts: RequestOptions): Promise<T> {
  const method = opts.method ?? 'GET';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const token = await getToken();

  try {
    const res = await fetch(buildUrl(path, opts.query), {
      method,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(opts.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        'X-Client-Version': CLIENT_VERSION,
        'X-Client-Platform': 'mobile',
        ...(opts.idempotencyKey ? { 'Idempotency-Key': opts.idempotencyKey } : {}),
      },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });

    if (res.status === 401) {
      onUnauthorized?.();
      throw await parseError(res);
    }
    if (!res.ok) throw await parseError(res);
    if (res.status === 204) return undefined as T;

    const json = (await res.json()) as { data?: T } | T;
    return (json as { data?: T }).data !== undefined
      ? (json as { data: T }).data
      : (json as T);
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if ((err as Error)?.name === 'AbortError') {
      throw new ApiError('TIMEOUT', 'The server took too long to answer.', 0);
    }
    throw new ApiError('NETWORK_ERROR', 'No connection. Check your internet and try again.', 0);
  } finally {
    clearTimeout(timer);
  }
}

export async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const method = opts.method ?? 'GET';
  const cacheTtl = opts.cacheTtlMs ?? (method === 'GET' ? 5 * 60_000 : 0);
  const key = cacheKey(path, opts.query);
  const retryable = opts.retry ?? method === 'GET';
  const attempts = retryable ? MAX_ATTEMPTS : 1;

  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const value = await once<T>(path, opts);
      if (method === 'GET' && cacheTtl > 0) await writeCache(key, value);
      return value;
    } catch (err) {
      lastError = err;
      const apiErr =
        err instanceof ApiError ? err : new ApiError('INTERNAL', 'Unexpected error.', 0);
      const canRetry = retryable && (apiErr.isOffline || isRetryableStatus(apiErr.status));
      if (!canRetry || attempt === attempts) break;
      await backoff(attempt);
    }
  }

  // Offline fallback: serve a cached GET body when the network is the only problem.
  if (method === 'GET' && cacheTtl > 0) {
    const cached = await readCache<T>(key, cacheTtl);
    if (cached !== null) return cached;
  }
  throw lastError;
}

export const api = {
  get: <T>(path: string, opts?: Omit<RequestOptions, 'method' | 'body'>): Promise<T> =>
    request<T>(path, { ...opts, method: 'GET' }),
  post: <T>(
    path: string,
    body?: unknown,
    opts?: Omit<RequestOptions, 'method' | 'body'>,
  ): Promise<T> => request<T>(path, { ...opts, method: 'POST', body }),
  patch: <T>(
    path: string,
    body?: unknown,
    opts?: Omit<RequestOptions, 'method' | 'body'>,
  ): Promise<T> => request<T>(path, { ...opts, method: 'PATCH', body }),
};
