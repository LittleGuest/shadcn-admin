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

export const TAB_KEEP_ALIVE_PAGES: Record<string, ComponentType> = {
  '/': Dashboard,
  '/about': About,
  '/analytics': AnalyticsDashboard,
  '/apps': Apps,
  '/chats': Chats,
  '/demos/ant-design': AntDesignDemo,
  '/profile': Profile,
  '/tasks': Tasks,
  '/users': Users,
  '/workspace': Workspace,
}

export const TAB_KEEP_ALIVE_ENABLED = true
