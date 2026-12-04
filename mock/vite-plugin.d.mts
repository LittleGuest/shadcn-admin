import type { Plugin } from 'vite'

/**
 * Vite plugin mounting the bundled mock menu API on `dev` and `preview`.
 * Declaration for `mock/vite-plugin.mjs`, which stays plain JS so it can run
 * inside the Vite config without going through the app's TS build.
 */
export declare function mockApiPlugin(): Plugin
