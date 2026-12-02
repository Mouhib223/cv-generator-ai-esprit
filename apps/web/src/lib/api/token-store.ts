/**
 * In-memory access token store.
 *
 * The access token deliberately lives only in memory (never in
 * localStorage — XSS must not be able to exfiltrate a bearer token).
 * The long-lived refresh token is an httpOnly cookie managed by the
 * API, invisible to JavaScript.
 */

let accessToken: string | null = null

export function setAccessToken(token: string | null): void {
  accessToken = token
}

export function getAccessToken(): string | null {
  return accessToken
}

export function clearAccessToken(): void {
  accessToken = null
}
