/**
 * Singleton API client.
 * Swap MockApiAdapter for HttpApiAdapter in Phase 5/6/7 by changing this file.
 */

import { MockApiAdapter } from './mock-adapter'
import type { ApiAdapter } from './adapter'

// TODO Phase 5: replace with HttpApiAdapter when the backend is ready.
export const apiClient: ApiAdapter = new MockApiAdapter()
