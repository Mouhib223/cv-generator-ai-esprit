// Test environment for unit + e2e tests.
// The e2e suite runs against the throwaway `db-test` service
// (docker compose up -d db-test, port 5434, database smartcv_test).
process.env.NODE_ENV ??= 'test'
process.env.API_PORT ??= '3000'
process.env.WEB_ORIGIN ??= 'http://localhost:5173'
process.env.DATABASE_URL ??=
  'postgresql://smartcv:smartcv_local@localhost:5434/smartcv_test?schema=public'
process.env.JWT_ACCESS_SECRET ??= 'test-access-secret-that-is-long-enough-123'
process.env.JWT_REFRESH_SECRET ??= 'test-refresh-secret-that-is-long-enough-456'
// Relaxed auth rate limit for e2e suites; the dedicated rate-limit spec
// overrides this to 5 before creating its app instance.
process.env.AUTH_THROTTLE_LIMIT ??= '100'
