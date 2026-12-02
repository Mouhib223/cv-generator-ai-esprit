/**
 * Singleton API client.
 *
 * Auth and user methods are served by the real API (HttpApiAdapter).
 * CV / version / AI methods are still mocked in-memory — replaced by
 * the HTTP implementation in Phase 6 (CVs) and Phase 7 (AI).
 */

import { HttpApiAdapter } from './http-adapter'
import type { ApiAdapter } from './adapter'

export const apiClient: ApiAdapter = new HttpApiAdapter()
