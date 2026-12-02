import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, fileURLToPath(new URL('../..', import.meta.url)))

  return {
    plugins: [tailwindcss(), react()],
    envDir: fileURLToPath(new URL('../..', import.meta.url)),
    // Injected as a literal in the client bundle; tests fall back to the
    // default via the typeof guard in src/lib/api/http.ts (import.meta
    // is not parseable under the Jest CJS transform).
    define: {
      __API_URL__: JSON.stringify(
        env.VITE_API_URL ?? 'http://localhost:3000/api',
      ),
    },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  }
})
