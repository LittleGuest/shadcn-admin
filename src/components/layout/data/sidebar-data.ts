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
import {
  IconAntdvNext,
  IconElementPlus,
  IconGithub,
  IconNaive,
  IconTdesign,
} from '@/assets/brand-icons'
import { ClerkLogo } from '@/assets/clerk-logo'
import { type SidebarData } from '../types'

export const sidebarData: SidebarData = {
  user: {
    name: 'satnaing',
    email: 'satnaingdev@gmail.com',
    avatar: '/avatars/shadcn.jpg',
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
          name: 'AccessDemo',
          title: 'nav.items.accessDemo',
          url: '/demos/access',
          icon: ShieldCheck,
          code: 'AC_100100',
          maxNumOfOpenTab: 3,
        },
        {
          title: 'nav.items.profile',
          url: '/profile',
          icon: UserCog,
          hideInMenu: true,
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
              hideInBreadcrumb: true,
            },
          ],
        },
        {
          title: 'nav.items.about',
          url: '/about',
          icon: Copyright,
          hideInTab: true,
        },
      ],
    },
    {
      title: 'nav.groups.demos',
      roles: ['super'],
      items: [
        {
          title: 'nav.items.antDesign',
          url: '/demos/ant-design',
          icon: Blocks,
          order: 1,
        },
        {
          title: 'nav.items.vbenProject',
          badgeType: 'dot',
          icon: FolderGit2,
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
            {
              title: 'nav.items.vbenAntdvNext',
              url: '/vben-admin/antdv-next',
              icon: IconAntdvNext,
              badgeType: 'dot',
              iframeSrc: 'https://antdv-next.vben.pro',
            },
            {
              title: 'nav.items.vbenNaive',
              url: '/vben-admin/naive',
              icon: IconNaive,
              badgeType: 'dot',
              iframeSrc: 'https://naive.vben.pro',
            },
            {
              title: 'nav.items.vbenTdesign',
              url: '/vben-admin/tdesign',
              icon: IconTdesign,
              badgeType: 'dot',
              iframeSrc: 'https://tdesign.vben.pro',
            },
            {
              title: 'nav.items.vbenElementPlus',
              url: '/vben-admin/ele',
              icon: IconElementPlus,
              badgeType: 'dot',
              iframeSrc: 'https://ele.vben.pro',
            },
          ],
        },
      ],
    },
  ],
}
