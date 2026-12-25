
const MENU_ENDPOINT = '/menu/all'

export type BackendMenuMeta = {
  title?: string
  icon?: string
  activeIcon?: string
  order?: number
  authority?: string[]
  affixTab?: boolean
  hideInMenu?: boolean
  hideChildrenInMenu?: boolean
  hideSidebar?: boolean
  hideInTab?: boolean
  hideInBreadcrumb?: boolean
  ignoreAccess?: boolean
  maxNumOfOpenTab?: number
  iframeSrc?: string
  badge?: string
  badgeType?: 'dot' | 'text'
  badgeVariants?: 'default' | 'destructive' | 'primary' | 'success' | 'warning'
  menuVisibleWithForbidden?: boolean
}

export type BackendMenuItem = {
  id?: number | string
  name: string
  path: string
  component?: string
  redirect?: string
  meta?: BackendMenuMeta
  children?: BackendMenuItem[]
}

export class MenuRequestError extends Error {
  readonly status: number

  constructor(message: string, status = 0) {
    super(message)
    this.name = 'MenuRequestError'
    this.status = status
  }
}

function getApiBaseUrl(): string {
  const configured = (import.meta.env.VITE_API_BASE_URL as string | undefined)
    ?.trim()
    .replace(/\/+$/, '')
  return configured ? configured : '/api'
}

function getMenuUrl(): string {
  return `${getApiBaseUrl()}${MENU_ENDPOINT}`
}

type MenuResponse = {
  code?: number
  data?: BackendMenuItem[]
  message?: string
}

const REQUEST_TIMEOUT = 10_000

function isMenuArray(value: unknown): value is BackendMenuItem[] {
  return Array.isArray(value)
}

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
