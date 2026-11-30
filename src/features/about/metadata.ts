/**
 * Static project metadata shown on the About page.
 *
 * The version, dependency lists and build time are injected at build time via
 * `__APP_METADATA__` (see `vite.config.ts`), mirroring vben's
 * `__VBEN_ADMIN_METADATA__` global.
 */
export const ABOUT_METADATA = {
  name: 'Shadcn Admin',
  version: __APP_METADATA__.version,
  license: 'MIT',
  buildTime: __APP_METADATA__.buildTime,
  dependencies: __APP_METADATA__.dependencies,
  devDependencies: __APP_METADATA__.devDependencies,
  repositoryUrl: 'https://github.com/satnaing/shadcn-admin',
  documentationUrl: 'https://github.com/satnaing/shadcn-admin#readme',
  previewUrl: 'https://shadcn-admin.netlify.app',
  authorName: 'satnaing',
  authorUrl: 'https://github.com/satnaing',
  authorEmail: 'satnaingdev@gmail.com',
}
