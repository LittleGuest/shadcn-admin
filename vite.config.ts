/// <reference types="vitest/config" />
import path from 'path'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import { playwright } from '@vitest/browser-playwright'
import { readFileSync } from 'node:fs'

type PackageMetadata = {
  version: string
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
}

const pkg = JSON.parse(
  readFileSync(new URL('./package.json', import.meta.url), 'utf-8')
) as PackageMetadata

export default defineConfig(({ mode }) => {
  // dev server 默认只监听回环地址，避免通过 /@fs/ 暴露项目源码；
  // 需要手机或局域网访问时设置 VITE_DEV_HOST=0.0.0.0（shell 的导出优先于 .env）
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const devHost =
    process.env.VITE_DEV_HOST?.trim() ||
    env.VITE_DEV_HOST?.trim() ||
    '127.0.0.1'

  return {
    define: {
      __APP_METADATA__: JSON.stringify({
        version: pkg.version,
        dependencies: pkg.dependencies ?? {},
        devDependencies: pkg.devDependencies ?? {},
        buildTime: new Date().toISOString(),
      }),
    },
    plugins: [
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
    server: {
      host: devHost,
      proxy: {
        '/api': {
          target: 'http://127.0.0.1:8080',
          changeOrigin: true,
        },
      },
    },
    preview: {
      proxy: {
        '/api': {
          target: 'http://127.0.0.1:8080',
          changeOrigin: true,
        },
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
            viewport: { width: 1280, height: 800 },
          },
        ],
      },
      coverage: {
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
  }
})
