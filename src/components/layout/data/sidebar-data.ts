import {
  ChartArea,
  Construction,
  Copyright,
  LayoutDashboard,
  Monitor,
  Bug,
  BookOpenText,
  FolderGit2,
  ListTodo,
  ListChecks,
  FileX,
  Lock,
  Bell,
  Package,
  Palette,
  LayoutGrid,
  ServerOff,
  Settings,
  Wrench,
  UserCog,
  UserX,
  Users,
  MessagesSquare,
  ShieldCheck,
  AudioWaveform,
  Blocks,
  Command,
  GalleryVerticalEnd,
} from 'lucide-react'
import { IconGithub } from '@/assets/brand-icons'
import { ClerkLogo } from '@/assets/clerk-logo'
import { type SidebarData } from '../types'

export const sidebarData: SidebarData = {
  user: {
    name: 'satnaing',
    email: 'satnaingdev@gmail.com',
    avatar: '/avatars/shadcn.jpg',
    // web-antd passes `tag-text="Pro"` to the user dropdown
    tagText: 'Pro',
  },
  teams: [
    {
      name: 'Shadcn Admin',
      logo: Command,
      plan: 'nav.team.vitePlan',
    },
    {
      name: 'Acme Inc',
      logo: GalleryVerticalEnd,
      plan: 'nav.team.enterprisePlan',
    },
    {
      name: 'Acme Corp.',
      logo: AudioWaveform,
      plan: 'nav.team.startupPlan',
    },
  ],
  navGroups: [
    {
      title: 'nav.groups.general',
      items: [
        {
          title: 'nav.items.dashboard',
          url: '/',
          icon: LayoutDashboard,
        },
        {
          title: 'nav.items.analytics',
          url: '/analytics',
          icon: ChartArea,
          // vben's Analytics route is pinned with `meta.affixTab`.
          affixTab: true,
        },
        {
          title: 'nav.items.workspace',
          url: '/workspace',
          icon: LayoutGrid,
        },
        {
          title: 'nav.items.tasks',
          url: '/tasks',
          icon: ListTodo,
          // vben's `meta.activeIcon`: the icon swaps while the route is active.
          activeIcon: ListChecks,
        },
        {
          title: 'nav.items.apps',
          url: '/apps',
          icon: Package,
        },
        {
          title: 'nav.items.chats',
          url: '/chats',
          badge: '3',
          icon: MessagesSquare,
        },
        {
          title: 'nav.items.users',
          url: '/users',
          icon: Users,
          roles: ['admin', 'super'],
        },
        {
          title: 'nav.items.securedByClerk',
          icon: ClerkLogo,
          // vben's `meta.hideChildrenInMenu`: the menu shows one link to the
          // first child, while every child route stays reachable.
          hideChildrenInMenu: true,
          items: [
            {
              title: 'nav.items.signIn',
              url: '/clerk/sign-in',
            },
            {
              title: 'nav.items.signUp',
              url: '/clerk/sign-up',
            },
            {
              title: 'nav.items.userManagement',
              url: '/clerk/user-management',
            },
          ],
        },
      ],
    },
    {
      title: 'nav.groups.pages',
      items: [
        {
          title: 'nav.items.auth',
          icon: ShieldCheck,
          items: [
            {
              title: 'nav.items.signIn',
              url: '/sign-in',
            },
            {
              title: 'nav.items.signIn2Col',
              url: '/sign-in-2',
            },
            {
              title: 'nav.items.signUp',
              url: '/sign-up',
            },
            {
              title: 'nav.items.forgotPassword',
              url: '/forgot-password',
            },
            {
              title: 'nav.items.otp',
              url: '/otp',
            },
            {
              title: 'nav.items.codeLogin',
              url: '/code-login',
            },
            {
              title: 'nav.items.qrcodeLogin',
              url: '/qrcode-login',
            },
          ],
        },
        {
          title: 'nav.items.errors',
          icon: Bug,
          items: [
            {
              title: 'nav.items.unauthorized',
              url: '/errors/unauthorized',
              icon: Lock,
            },
            {
              title: 'nav.items.forbidden',
              url: '/errors/forbidden',
              icon: UserX,
            },
            {
              title: 'nav.items.notFound',
              url: '/errors/not-found',
              icon: FileX,
            },
            {
              title: 'nav.items.internalServerError',
              url: '/errors/internal-server-error',
              icon: ServerOff,
            },
            {
              title: 'nav.items.maintenanceError',
              url: '/errors/maintenance-error',
              icon: Construction,
            },
          ],
        },
      ],
    },
    {
      title: 'nav.groups.other',
      items: [
        {
          title: 'nav.items.accessDemo',
          url: '/demos/access',
          icon: ShieldCheck,
          // Only reachable with this code in `mixed` access mode; `frontend`
          // mode ignores codes and shows it to every signed-in role.
          code: 'AC_100100',
          // vben's `meta.maxNumOfOpenTab`: at most three tabs of this route.
          maxNumOfOpenTab: 3,
        },
        {
          title: 'nav.items.profile',
          url: '/profile',
          icon: UserCog,
          // vben's Profile route: routable from the user menu, absent from the
          // menu itself (`meta.hideInMenu`).
          hideInMenu: true,
          // ...and it does not take a tab either (`meta.hideInTab`).
          hideInTab: true,
        },
        {
          title: 'nav.items.settings',
          icon: Settings,
          roles: ['super'],
          items: [
            {
              title: 'nav.items.profile',
              url: '/settings',
              icon: UserCog,
            },
            {
              title: 'nav.items.account',
              url: '/settings/account',
              icon: Wrench,
              // Account settings stay reachable for every signed-in role, even
              // though the group above is reserved for `super`
              // (`meta.ignoreAccess` on the route).
              ignoreAccess: true,
            },
            {
              title: 'nav.items.appearance',
              url: '/settings/appearance',
              icon: Palette,
            },
            {
              title: 'nav.items.notifications',
              url: '/settings/notifications',
              icon: Bell,
            },
            {
              title: 'nav.items.display',
              url: '/settings/display',
              icon: Monitor,
              // vben's `meta.hideInBreadcrumb`: keep only the group crumb.
              hideInBreadcrumb: true,
            },
          ],
        },
        {
          title: 'nav.items.about',
          url: '/about',
          icon: Copyright,
          // vben's `meta.hideInTab`: about renders without owning a tab.
          hideInTab: true,
        },
      ],
    },
    {
      title: 'nav.groups.demos',
      // The demo area is reserved for the `super` role in this project's
      // access-control example; vben resolves the same idea from
      // `meta.authority` on each route.
      roles: ['super'],
      items: [
        {
          title: 'nav.items.antDesign',
          url: '/demos/ant-design',
          icon: Blocks,
          order: 1,
        },
        // vben's `VbenProject` route group: `Document` is an embedded page
        // (`meta.iframeSrc`), while `Github` is a plain external link.
        {
          title: 'nav.items.vbenProject',
          badgeType: 'dot',
          icon: FolderGit2,
          // vben's `meta.order`: negative values float to the top of the group.
          order: -1,
          items: [
            {
              title: 'nav.items.vbenDocument',
              url: '/vben-admin/document',
              icon: BookOpenText,
              iframeSrc: 'https://doc.vben.pro',
            },
            {
              title: 'nav.items.vbenGithub',
              url: 'https://github.com/vbenjs/vue-vben-admin',
              icon: IconGithub,
            },
          ],
        },
      ],
    },
  ],
}
