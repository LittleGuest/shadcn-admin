/// <reference types="vitest/config" />
import path from 'path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import { playwright } from '@vitest/browser-playwright'
import { readFileSync } from 'node:fs'
import { mockApiPlugin } from './mock/vite-plugin.mjs'

type PackageMetadata = {
  version: string
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
}

const pkg = JSON.parse(
  readFileSync(new URL('./package.json', import.meta.url), 'utf-8')
) as PackageMetadata

// https://vite.dev/config/
export default defineConfig({
  // Build metadata consumed by the About page, mirroring vben's
  // `__VBEN_ADMIN_METADATA__` injected by its `inject-metadata` plugin.
  define: {
    __APP_METADATA__: JSON.stringify({
      version: pkg.version,
      dependencies: pkg.dependencies ?? {},
      devDependencies: pkg.devDependencies ?? {},
      buildTime: new Date().toISOString(),
    }),
  },
  plugins: [
    // Serves `/api/menu/all` for the `backend` access mode in dev and preview.
    mockApiPlugin(),
    tanstackRouter({
      target: 'react',
      autoCodeSplitting: true,
    }),
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    silent: 'passed-only',
    unstubEnvs: true,
    setupFiles: ['./src/test-utils/setup.ts'],
    browser: {
      enabled: true,
      provider: playwright(),
      instances: [
        {
          browser: 'chromium',
          // Render at a desktop size so `md:` breakpoint-only UI is testable.
          viewport: { width: 1280, height: 800 },
        },
      ],
    },
    coverage: {
      // include: ['src/**/*.{js,jsx,ts,tsx}'], // Uncomment to expand the report to all src/**/* so untested modules appear as 0% coverage.
      exclude: [
        'src/components/ui/**',
        'src/assets/**',
        'src/tanstack-table.d.ts',
        'src/routeTree.gen.ts',
        'src/test-utils/**',
        'src/routes/**',
      ],
    },
  },
})
