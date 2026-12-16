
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
