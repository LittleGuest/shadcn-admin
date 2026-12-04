/**
 * The menu endpoint behind vben's `backend` access mode.
 *
 * vben's `generateRoutesByBackend` calls `fetchMenuListAsync`, which posts to
 * `/menu/all` and converts the returned tree into routes. The tree owns the
 * names, the paths, the components and the `meta` of every entry, so the client
 * renders exactly what the server hands out instead of filtering a local copy.
 */

/** Path of the menu endpoint, relative to the API base. */
const MENU_ENDPOINT = '/menu/all'

/** vben's `RouteMeta`, limited to the fields this project renders. */
export type BackendMenuMeta = {
  /** i18n key (or literal label) of the menu title. */
  title?: string
  /** Icon name, e.g. `lucide:layout-dashboard` (vben's icon font naming). */
  icon?: string
  /** Icon shown while the entry is active (`meta.activeIcon`). */
  activeIcon?: string
  /** Menu sort order inside its parent (`meta.order`). */
  order?: number
  /** Roles allowed to see the entry; the server normally filters already. */
  authority?: string[]
  affixTab?: boolean
  hideInMenu?: boolean
  hideChildrenInMenu?: boolean
  hideInTab?: boolean
  hideInBreadcrumb?: boolean
  ignoreAccess?: boolean
  maxNumOfOpenTab?: number
  /** Embedded page url (`meta.iframeSrc`). */
  iframeSrc?: string
  badge?: string
  badgeType?: 'dot' | 'text'
  badgeVariants?: 'default' | 'destructive' | 'primary' | 'success' | 'warning'
  /** Menu keeps the entry but the page answers 403 (`meta.menuVisibleWithForbidden`). */
  menuVisibleWithForbidden?: boolean
}

/** One node of the tree returned by `/menu/all` (vben's `RouteRecordStringComponent`). */
export type BackendMenuItem = {
  id?: number | string
  /** Unique route name; vben logs an error when it is missing. */
  name: string
  /** Absolute for root entries, relative to the parent for children. */
  path: string
  /** Component path such as `/dashboard/analytics/index`, resolved against the local page map. */
  component?: string
  redirect?: string
  meta?: BackendMenuMeta
  children?: BackendMenuItem[]
}

/** Error raised by the menu request, carrying the HTTP status when there is one. */
export class MenuRequestError extends Error {
  readonly status: number

  constructor(message: string, status = 0) {
    super(message)
    this.name = 'MenuRequestError'
    this.status = status
  }
}

/**
 * API base url. `/api` by default, which is where the bundled mock API
 * (`mock/menu-server.mjs`) serves the menu in `dev` and `preview`; set
 * `VITE_API_BASE_URL` to point at a real service.
 */
function getApiBaseUrl(): string {
  const configured = (import.meta.env.VITE_API_BASE_URL as string | undefined)
    ?.trim()
    .replace(/\/+$/, '')
  return configured ? configured : '/api'
}

function getMenuUrl(): string {
  return `${getApiBaseUrl()}${MENU_ENDPOINT}`
}

/** vben's response envelope (`useResponseSuccess`). */
type MenuResponse = {
  code?: number
  data?: BackendMenuItem[]
  message?: string
}

const REQUEST_TIMEOUT = 10_000

function isMenuArray(value: unknown): value is BackendMenuItem[] {
  return Array.isArray(value)
}

/**
 * Fetch the menu tree the signed-in account may use.
 *
 * The session rides on the `Authorization` header like vben's request client;
 * the demo also keeps the signed-in account in a cookie, which the bundled mock
 * API reads to decide the tree. A 401 tells the caller the session is gone.
 */
export async function fetchMenus(
  accessToken: string,
  signal?: AbortSignal
): Promise<BackendMenuItem[]> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT)
  const abort = () => controller.abort()
  signal?.addEventListener('abort', abort)

  try {
    const response = await fetch(getMenuUrl(), {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      credentials: 'same-origin',
      signal: controller.signal,
    })

    if (response.status === 401) {
      throw new MenuRequestError('Session expired', 401)
    }
    if (!response.ok) {
      throw new MenuRequestError(
        `Menu request failed with ${response.status}`,
        response.status
      )
    }

    let payload: MenuResponse
    try {
      payload = (await response.json()) as MenuResponse
    } catch {
      throw new MenuRequestError('Menu response is not valid JSON')
    }

    // vben treats any non-zero `code` as a failed business response.
    if (typeof payload.code === 'number' && payload.code !== 0) {
      throw new MenuRequestError(
        payload.message ?? `Menu request failed with code ${payload.code}`,
        response.status
      )
    }
    if (!isMenuArray(payload.data)) {
      throw new MenuRequestError('Menu response is missing a menu array')
    }

    return payload.data
  } catch (error) {
    if (error instanceof MenuRequestError) throw error
    if ((error as Error)?.name === 'AbortError') {
      throw new MenuRequestError('Menu request timed out')
    }
    throw new MenuRequestError(
      error instanceof Error ? error.message : 'Menu request failed'
    )
  } finally {
    clearTimeout(timeout)
    signal?.removeEventListener('abort', abort)
  }
}
