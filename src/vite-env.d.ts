/// <reference types="vite/client" />

/** Build metadata injected by `vite.config.ts`, used by the About page. */
declare const __APP_METADATA__: {
  version: string
  dependencies: Record<string, string>
  devDependencies: Record<string, string>
  buildTime: string
}
