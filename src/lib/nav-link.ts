/** Structural subset of a navigation item, enough to resolve its target. */
type NavTarget = {
  url?: unknown
  newWindow?: boolean
}

/**
 * vben treats any http(s) menu path as an external link: `useNavigation`
 * opens it with `window.open` instead of pushing a route. The same rule is
 * used by `isHttpUrl` in `@vben/utils`.
 */
export function isExternalUrl(url?: unknown): boolean {
  if (typeof url !== 'string' || !url) return false
  return /^(?:https?:)?\/\//i.test(url)
}

/**
 * Whether activating a menu item leaves the SPA, either because the URL is an
 * external link or because the item opts into `openInNewWindow`.
 */
export function opensInNewWindow(item: NavTarget): boolean {
  return isExternalUrl(item.url) || item.newWindow === true
}
