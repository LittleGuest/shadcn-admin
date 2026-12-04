/**
 * Minimal HTTP implementation of the endpoints behind `backend` access mode,
 * mounted into Vite `dev` and `preview` by `mock/vite-plugin.mjs`.
 *
 * It behaves like vben's `apps/backend-mock`: the session cookie decides who is
 * asking, the server filters the tree by role, and a request without a valid
 * session gets 401 instead of a menu.
 */

import { CODES_BY_ROLE, MENU_TREE } from './menu-data.mjs'

const SESSION_COOKIE = 'auth_user'
const DEFAULT_DELAY_MS = Number(process.env.MOCK_MENU_DELAY_MS ?? 0)

function readCookie(header, name) {
  if (!header) return undefined
  for (const part of header.split(';')) {
    const entry = part.trim()
    if (!entry.startsWith(`${name}=`)) continue
    return entry.slice(name.length + 1)
  }
  return undefined
}

/** Decode the signed-in account the client keeps in `auth_user`. */
function readSession(req) {
  const raw = readCookie(req.headers.cookie, SESSION_COOKIE)
  if (!raw) return null

  let value = raw
  try {
    value = decodeURIComponent(raw)
  } catch {
    return null
  }

  try {
    const user = JSON.parse(value)
    if (!user || typeof user !== 'object') return null
    if (!Array.isArray(user.role) || user.role.length === 0) return null
    if (!user.exp || user.exp <= Date.now()) return null
    return user
  } catch {
    return null
  }
}

/**
 * Keep the nodes the role may see. `menuVisibleForbiddenFor` nodes stay in the
 * tree with `meta.menuVisibleWithForbidden`, which the client turns into a 403
 * page while keeping the menu link.
 */
function filterTree(nodes, role) {
  const visible = []

  for (const node of nodes) {
    const roles = node.meta?.authority
    const allowedByRole = !roles?.length || roles.includes(role)
    const forbiddenFor = node.meta?.menuVisibleForbiddenFor ?? []
    const visibleWithForbidden = !allowedByRole && forbiddenFor.includes(role)

    if (!allowedByRole && !visibleWithForbidden) continue

    const copy = {
      id: node.id,
      name: node.name,
      path: node.path,
      component: node.component,
      meta: { ...node.meta },
    }
    // Server-side hints never leave the server: the client renders exactly
    // what it is given, it does not re-filter.
    delete copy.meta.authority
    delete copy.meta.menuVisibleForbiddenFor

    if (visibleWithForbidden) {
      copy.meta.menuVisibleWithForbidden = true
      delete copy.meta.hideInMenu
    }

    if (node.children?.length) {
      copy.children = filterTree(node.children, role)
      if (!copy.children.length && !copy.component) continue
    }

    visible.push(copy)
  }

  return visible
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload)
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(body)
}

function respondMenu(res, session) {
  const role = session.role[0]
  const menus = filterTree(MENU_TREE, role)
  sendJson(res, 200, { code: 0, data: menus, message: 'ok' })
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Connect-style middleware. Non-API requests fall through to the dev server.
 */
export function createMockApiMiddleware() {
  return async function mockApi(req, res, next) {
    const url = new URL(req.url ?? '/', 'http://localhost')
    if (!url.pathname.startsWith('/api/')) return next()

    if (req.method !== 'GET') {
      sendJson(res, 405, { code: 405, data: null, message: 'Method Not Allowed' })
      return
    }

    const session = readSession(req)

    if (url.pathname === '/api/menu/all') {
      if (!session) {
        sendJson(res, 401, { code: 401, data: null, message: 'Unauthorized' })
        return
      }
      if (DEFAULT_DELAY_MS > 0) await wait(DEFAULT_DELAY_MS)
      respondMenu(res, session)
      return
    }

    if (url.pathname === '/api/auth/codes') {
      if (!session) {
        sendJson(res, 401, { code: 401, data: null, message: 'Unauthorized' })
        return
      }
      const codes = new Set()
      for (const role of session.role) {
        for (const code of CODES_BY_ROLE[role] ?? []) codes.add(code)
      }
      sendJson(res, 200, { code: 0, data: [...codes], message: 'ok' })
      return
    }

    return next()
  }
}
