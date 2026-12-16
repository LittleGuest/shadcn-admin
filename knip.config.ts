import type { KnipConfig } from 'knip'

const config: KnipConfig = {
  ignore: [
    'src/components/ui/**',
    'src/components/layout/app-title.tsx',
    'src/tanstack-table.d.ts',
    'mock/vite-plugin.d.mts',
    'vitest.local.config.ts',
  ],
}

export default config