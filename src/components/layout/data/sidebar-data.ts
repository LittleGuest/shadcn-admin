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
            },
          ],
        },
        {
          title: 'nav.items.about',
          url: '/about',
          icon: Copyright,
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
        },
        // vben's `VbenProject` route group: `Document` is an embedded page
        // (`meta.iframeSrc`), while `Github` is a plain external link.
        {
          title: 'nav.items.vbenProject',
          badgeType: 'dot',
          icon: FolderGit2,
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
