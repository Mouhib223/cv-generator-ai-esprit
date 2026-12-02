/**
 * Singleton API client.
 *
 * Auth, user and CV methods → real API (HttpApiAdapter).
 * Version and AI methods still mocked (in-memory):
 *   TODO Phase 7: AI endpoints.
 *   TODO Phase 11: Version endpoints.
 */

import { HttpApiAdapter } from './http-adapter'
import type { ApiAdapter } from './adapter'

export const apiClient: ApiAdapter = new HttpApiAdapter()
