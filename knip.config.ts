import type { KnipConfig } from 'knip'

const config: KnipConfig = {
  ignore: [
    'src/components/ui/**',
    'src/components/layout/app-title.tsx',
    'src/tanstack-table.d.ts',
    // Type declaration-only file for the mock API plugin.
    'mock/vite-plugin.d.mts',
    // Local test config for machines that cannot download Playwright browsers.
    'vitest.local.config.ts',
  ],
}

export default config