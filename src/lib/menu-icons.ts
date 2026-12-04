import type { ElementType } from 'react'
import {
  Bell,
  Blocks,
  BookOpenText,
  Bug,
  ChartArea,
  Construction,
  Copyright,
  FileX,
  FolderGit2,
  LayoutDashboard,
  LayoutGrid,
  ListChecks,
  ListTodo,
  Lock,
  MessagesSquare,
  Monitor,
  Package,
  Palette,
  ServerOff,
  Settings,
  ShieldCheck,
  UserCog,
  Users,
  UserX,
  Wrench,
} from 'lucide-react'
import { IconGithub } from '@/assets/brand-icons'
import { ClerkLogo } from '@/assets/clerk-logo'

/**
 * Icon names a backend menu may use.
 *
 * vben ships an icon font and resolves names such as `lucide:layout-dashboard`
 * at runtime; a React build has to map them onto real components. The registry
 * is intentionally explicit so the bundle only carries the icons the menu can
 * actually ask for, and an unknown name simply renders without an icon.
 */
const ICONS: Record<string, ElementType> = {
  'lucide:layout-dashboard': LayoutDashboard,
  'lucide:area-chart': ChartArea,
  'lucide:layout-grid': LayoutGrid,
  'lucide:list-todo': ListTodo,
  'lucide:list-checks': ListChecks,
  'lucide:package': Package,
  'lucide:messages-square': MessagesSquare,
  'lucide:users': Users,
  'lucide:shield-check': ShieldCheck,
  'lucide:settings': Settings,
  'lucide:wrench': Wrench,
  'lucide:user-cog': UserCog,
  'lucide:bell': Bell,
  'lucide:monitor': Monitor,
  'lucide:palette': Palette,
  'lucide:bug': Bug,
  'lucide:lock': Lock,
  'lucide:user-x': UserX,
  'lucide:file-x': FileX,
  'lucide:server-off': ServerOff,
  'lucide:construction': Construction,
  'lucide:copyright': Copyright,
  'lucide:blocks': Blocks,
  'lucide:folder-git-2': FolderGit2,
  'lucide:book-open-text': BookOpenText,
  'custom:clerk': ClerkLogo,
  'custom:github': IconGithub,
}

/**
 * Resolve a backend icon name. Both the vben `prefix:name` form and the bare
 * `kebab-case` / `PascalCase` forms are accepted so a server can send whichever
 * naming it already uses.
 */
export function resolveMenuIcon(
  name: string | undefined
): ElementType | undefined {
  if (!name) return undefined
  const key = name.trim().toLowerCase()
  if (ICONS[key]) return ICONS[key]

  const withoutPrefix = key.includes(':')
    ? key.split(':').slice(1).join(':')
    : key
  return ICONS[`lucide:${withoutPrefix}`]
}
