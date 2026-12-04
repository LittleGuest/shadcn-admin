/// <reference types="vitest/config" />
// 本地跑测试用的配置：复用 vite.config.ts 的全部设置，只把浏览器换成系统里
// 已安装的 Chrome（channel: 'chrome'）。适用于无法下载 Playwright 自带
// Chromium 的机器（例如公司网络受限）。CI 仍使用 pnpm test 与官方二进制。
import path from 'path'
import { defineConfig } from 'vite'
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

export default defineConfig({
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
  test: {
    silent: 'passed-only',
    unstubEnvs: true,
    setupFiles: ['./src/test-utils/setup.ts'],
    browser: {
      enabled: true,
      provider: playwright({ launchOptions: { channel: 'chrome' } }),
      instances: [
        {
          browser: 'chromium',
          viewport: { width: 1280, height: 800 },
        },
      ],
    },
  },
})
