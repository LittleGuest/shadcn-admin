import type { ComponentType } from 'react'
import { About } from '@/features/about'
import { Apps } from '@/features/apps'
import { Chats } from '@/features/chats'
import { Dashboard } from '@/features/dashboard'
import { AnalyticsDashboard } from '@/features/dashboard/analytics'
import { AntDesignDemo } from '@/features/demos/antd'
import { Profile } from '@/features/profile'
import { Tasks } from '@/features/tasks'
import { Users } from '@/features/users'
import { Workspace } from '@/features/workspace'
import { ComingSoon } from '@/components/coming-soon'

/**
 * Pages eligible for the tabbar keep-alive cache, mirroring vben's
 * `<KeepAlive>` around the router view: every open tab renders its page
 * through the cache host instead of the router outlet, so filter, dialog and
 * scroll state survive tab switches.
 *
 * vben caches route components by component name, so all search variants of
 * the same route share one instance; the registry is keyed by pathname to
 * match that behaviour. Routes with a parent layout route (settings) and
 * embedded iframe pages are rendered through the router outlet as before.
 */
export const TAB_KEEP_ALIVE_PAGES: Record<string, ComponentType> = {
  '/': Dashboard,
  '/about': About,
  '/analytics': AnalyticsDashboard,
  '/apps': Apps,
  '/chats': Chats,
  '/demos/ant-design': AntDesignDemo,
  '/help-center': ComingSoon,
  '/profile': Profile,
  '/tasks': Tasks,
  '/users': Users,
  '/workspace': Workspace,
}

/** Master switch, matching vben's `tabbar.keepAlive` default (`true`). */
export const TAB_KEEP_ALIVE_ENABLED = true
