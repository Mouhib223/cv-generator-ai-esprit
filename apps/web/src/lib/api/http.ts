/**
 * Authenticated HTTP layer for the real API.
 *
 * - attaches the in-memory access token as a Bearer header;
 * - on 401, performs ONE silent refresh (single-flight, cookie-based)
 *   and retries the original request once;
 * - if the refresh fails, clears the token and notifies session-expired
 *   listeners (the AuthProvider signs the user out).
 */

import { clearAccessToken, getAccessToken, setAccessToken } from './token-store'
import type { ApiError } from './types'

// Injected at build time by Vite (vite.config.ts `define`); absent in tests,
// where the typeof guard falls back to the local default.
declare const __API_URL__: string | undefined

const API_BASE =
  typeof __API_URL__ !== 'undefined' ? __API_URL__ : 'http://localhost:3000/api'

export class ApiRequestError extends Error {
  readonly statusCode: number
  readonly code: string
  readonly details: unknown

  constructor(error: ApiError) {
    super(error.message)
    this.name = 'ApiRequestError'
    this.statusCode = error.statusCode
    this.code = error.code ?? 'HTTP_ERROR'
    this.details = error.details
  }
}

type SessionExpiredListener = () => void
const sessionExpiredListeners = new Set<SessionExpiredListener>()

export function onSessionExpired(listener: SessionExpiredListener): () => void {
  sessionExpiredListeners.add(listener)
  return () => sessionExpiredListeners.delete(listener)
}

// ─── Silent refresh (single-flight) ─────────────────────────────────────────

let refreshInFlight: Promise<boolean> | null = null

export async function refreshTokens(): Promise<boolean> {
  refreshInFlight ??= (async () => {
    try {
      const res = await fetch(`${API_BASE}/v1/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
      })
      if (!res.ok) return false
      const body = (await res.json()) as { accessToken: string }
      setAccessToken(body.accessToken)
      return true
    } catch {
      return false
    } finally {
      // Allow the next refresh attempt after this one settles.
      window.setTimeout(() => {
        refreshInFlight = null
      }, 0)
    }
  })()
  return refreshInFlight
}

// ─── Fetch wrapper ──────────────────────────────────────────────────────────

export interface ApiFetchOptions {
  method?: string
  body?: unknown
  signal?: AbortSignal
}

export async function apiFetch(
  path: string,
  options: ApiFetchOptions = {},
  retried = false,
): Promise<Response> {
  const token = getAccessToken()

  const res = await fetch(`${API_BASE}/v1${path}`, {
    method: options.method ?? 'GET',
    credentials: 'include',
    signal: options.signal,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.body !== undefined
        ? { 'Content-Type': 'application/json' }
        : {}),
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  })

  // Single silent-refresh retry on 401 for protected requests.
  if (res.status === 401 && !retried && !path.startsWith('/auth/')) {
    const refreshed = await refreshTokens()
    if (refreshed) {
      return apiFetch(path, options, true)
    }
    clearAccessToken()
    for (const listener of sessionExpiredListeners) listener()
  }

  return res
}

/** Throws ApiRequestError when the response is not ok. */
export async function apiJson<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const res = await apiFetch(path, options)

  if (!res.ok) {
    let error: ApiError = {
      statusCode: res.status,
      code: 'HTTP_ERROR',
      message: 'La requête a échoué. Réessayez dans un instant.',
      details: null,
      timestamp: new Date().toISOString(),
      path,
    }
    try {
      error = (await res.json()) as ApiError
    } catch {
      // non-JSON error body — keep the fallback
    }
    throw new ApiRequestError(error)
  }

  if (res.status === 204) return undefined as T
  return (await res.json()) as T
}
