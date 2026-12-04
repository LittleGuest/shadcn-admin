/**
 * Mounts the mock menu API on the Vite dev server *and* on `vite preview`, so
 * `pnpm dev` and `pnpm preview` both answer `/api/menu/all`. A real deployment
 * points `VITE_API_BASE_URL` at the actual service instead.
 */

import { createMockApiMiddleware } from './menu-server.mjs'

export function mockApiPlugin() {
  const attach = (server) => {
    server.middlewares.use(createMockApiMiddleware())
  }

  return {
    name: 'vben-react:mock-api',
    configureServer: attach,
    configurePreviewServer: attach,
  }
}
