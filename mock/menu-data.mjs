/**
 * Menu tree served by the bundled mock API (`/api/menu/all`).
 *
 * The shape follows vben's `backend-mock/utils/mock-data.ts` (route records with
 * `name` / `path` / `component` / `meta`), because the client converts them with
 * the same rules as `generateRoutesByBackend`. Two mock-only hints exist:
 * `authority` (the roles the server keeps the node for) and
 * `menuVisibleForbiddenFor` (roles that keep the menu entry but get a 403), the
 * latter standing in for vben's `meta.menuVisibleWithForbidden`.
 *
 * Both hints are stripped before the response leaves the server — the client
 * must never see why a node was filtered.
 */

const DASHBOARD = {
  name: 'Dashboard',
  path: '/',
  component: '/dashboard/index',
  meta: { title: 'nav.items.dashboard', icon: 'lucide:layout-dashboard', order: 1 },
}

export const MENU_TREE = [
  {
    name: 'General',
    path: '/general',
    component: 'BasicLayout',
    meta: { title: 'nav.groups.general', order: 1 },
    children: [
      DASHBOARD,
      {
        name: 'Analytics',
        path: '/analytics',
        component: '/dashboard/analytics/index',
        meta: {
          title: 'nav.items.analytics',
          icon: 'lucide:area-chart',
          affixTab: true,
        },
      },
      {
        name: 'Workspace',
        path: '/workspace',
        component: '/dashboard/workspace/index',
        meta: { title: 'nav.items.workspace', icon: 'lucide:layout-grid' },
      },
      {
        name: 'Tasks',
        path: '/tasks',
        component: '/tasks/index',
        meta: {
          title: 'nav.items.tasks',
          icon: 'lucide:list-todo',
          activeIcon: 'lucide:list-checks',
        },
      },
      {
        name: 'Apps',
        path: '/apps',
        component: '/apps/index',
        meta: { title: 'nav.items.apps', icon: 'lucide:package' },
      },
      {
        name: 'Chats',
        path: '/chats',
        component: '/chats/index',
        meta: {
          title: 'nav.items.chats',
          icon: 'lucide:messages-square',
          badge: '3',
        },
      },
      {
        name: 'Users',
        path: '/users',
        component: '/users/index',
        meta: {
          title: 'nav.items.users',
          icon: 'lucide:users',
          authority: ['admin', 'super'],
        },
      },
      {
        name: 'Clerk',
        path: '/clerk',
        component: 'BasicLayout',
        meta: {
          title: 'nav.items.securedByClerk',
          icon: 'custom:clerk',
          hideChildrenInMenu: true,
        },
        children: [
          {
            name: 'ClerkSignIn',
            path: '/clerk/sign-in',
            component: '/clerk/sign-in',
            meta: { title: 'nav.items.signIn' },
          },
          {
            name: 'ClerkSignUp',
            path: '/clerk/sign-up',
            component: '/clerk/sign-up',
            meta: { title: 'nav.items.signUp' },
          },
          {
            name: 'ClerkUserManagement',
            path: '/clerk/user-management',
            component: '/clerk/user-management',
            meta: { title: 'nav.items.userManagement' },
          },
        ],
      },
    ],
  },
  {
    name: 'Pages',
    path: '/pages',
    component: 'BasicLayout',
    meta: { title: 'nav.groups.pages', order: 2 },
    children: [
      {
        name: 'Auth',
        path: '/auth',
        component: 'BasicLayout',
        meta: { title: 'nav.items.auth', icon: 'lucide:shield-check' },
        children: [
          {
            name: 'SignIn',
            path: '/sign-in',
            component: '/auth/sign-in',
            meta: { title: 'nav.items.signIn' },
          },
          {
            name: 'SignIn2',
            path: '/sign-in-2',
            component: '/auth/sign-in-2',
            meta: { title: 'nav.items.signIn2Col' },
          },
          {
            name: 'SignUp',
            path: '/sign-up',
            component: '/auth/sign-up',
            meta: { title: 'nav.items.signUp' },
          },
          {
            name: 'ForgotPassword',
            path: '/forgot-password',
            component: '/auth/forgot-password',
            meta: { title: 'nav.items.forgotPassword' },
          },
          {
            name: 'Otp',
            path: '/otp',
            component: '/auth/otp',
            meta: { title: 'nav.items.otp' },
          },
          {
            name: 'CodeLogin',
            path: '/code-login',
            component: '/auth/code-login',
            meta: { title: 'nav.items.codeLogin' },
          },
          {
            name: 'QrCodeLogin',
            path: '/qrcode-login',
            component: '/auth/qrcode-login',
            meta: { title: 'nav.items.qrcodeLogin' },
          },
        ],
      },
      {
        name: 'Errors',
        path: '/errors',
        component: 'BasicLayout',
        meta: { title: 'nav.items.errors', icon: 'lucide:bug' },
        children: [
          {
            name: 'Unauthorized',
            path: '/errors/unauthorized',
            component: '/errors/401',
            meta: { title: 'nav.items.unauthorized', icon: 'lucide:lock' },
          },
          {
            name: 'Forbidden',
            path: '/errors/forbidden',
            component: '/errors/403',
            meta: { title: 'nav.items.forbidden', icon: 'lucide:user-x' },
          },
          {
            name: 'NotFound',
            path: '/errors/not-found',
            component: '/errors/404',
            meta: { title: 'nav.items.notFound', icon: 'lucide:file-x' },
          },
          {
            name: 'InternalServerError',
            path: '/errors/internal-server-error',
            component: '/errors/500',
            meta: {
              title: 'nav.items.internalServerError',
              icon: 'lucide:server-off',
            },
          },
          {
            name: 'MaintenanceError',
            path: '/errors/maintenance-error',
            component: '/errors/503',
            meta: {
              title: 'nav.items.maintenanceError',
              icon: 'lucide:construction',
            },
          },
        ],
      },
    ],
  },
  {
    name: 'Other',
    path: '/other',
    component: 'BasicLayout',
    meta: { title: 'nav.groups.other', order: 3 },
    children: [
      {
        name: 'AccessDemo',
        path: '/demos/access',
        component: '/demos/access/index',
        meta: {
          title: 'nav.items.accessDemo',
          icon: 'lucide:shield-check',
          maxNumOfOpenTab: 3,
        },
      },
      {
        name: 'Profile',
        path: '/profile',
        component: '/_core/profile/index',
        meta: {
          title: 'nav.items.profile',
          icon: 'lucide:user-cog',
          hideInMenu: true,
          hideInTab: true,
        },
      },
      {
        name: 'Settings',
        path: '/settings',
        component: 'BasicLayout',
        meta: {
          title: 'nav.items.settings',
          icon: 'lucide:settings',
          authority: ['super'],
          // vben's `menuVisibleWithForbidden`: `admin` keeps the menu entry so
          // it can ask for the permission, but the pages answer 403.
          menuVisibleForbiddenFor: ['admin'],
        },
        children: [
          {
            name: 'SettingsProfile',
            path: '/settings',
            component: '/_core/settings/index',
            meta: { title: 'nav.items.profile', icon: 'lucide:user-cog' },
          },
          {
            name: 'SettingsAccount',
            path: '/settings/account',
            component: '/_core/settings/account',
            meta: { title: 'nav.items.account', icon: 'lucide:wrench' },
          },
          {
            name: 'SettingsAppearance',
            path: '/settings/appearance',
            component: '/_core/settings/appearance',
            meta: { title: 'nav.items.appearance', icon: 'lucide:palette' },
          },
          {
            name: 'SettingsNotifications',
            path: '/settings/notifications',
            component: '/_core/settings/notifications',
            meta: { title: 'nav.items.notifications', icon: 'lucide:bell' },
          },
          {
            name: 'SettingsDisplay',
            path: '/settings/display',
            component: '/_core/settings/display',
            meta: {
              title: 'nav.items.display',
              icon: 'lucide:monitor',
              hideInBreadcrumb: true,
            },
          },
        ],
      },
      {
        name: 'About',
        path: '/about',
        component: '/_core/about/index',
        meta: {
          title: 'nav.items.about',
          icon: 'lucide:copyright',
          hideInTab: true,
        },
      },
    ],
  },
  {
    name: 'Demos',
    path: '/demos',
    component: 'BasicLayout',
    meta: { title: 'nav.groups.demos', order: 4, authority: ['super'] },
    children: [
      {
        name: 'AntDesign',
        path: '/demos/ant-design',
        component: '/demos/antd/index',
        meta: {
          title: 'nav.items.antDesign',
          icon: 'lucide:blocks',
          order: 1,
        },
      },
      {
        name: 'VbenProject',
        path: '/vben-project',
        component: 'BasicLayout',
        meta: {
          title: 'nav.items.vbenProject',
          icon: 'lucide:folder-git-2',
          badgeType: 'dot',
          order: -1,
        },
        children: [
          {
            name: 'VbenDocument',
            path: '/vben-admin/document',
            component: 'IFrameView',
            meta: {
              title: 'nav.items.vbenDocument',
              icon: 'lucide:book-open-text',
              iframeSrc: 'https://doc.vben.pro',
            },
          },
          {
            name: 'VbenGithub',
            path: 'https://github.com/vbenjs/vue-vben-admin',
            component: 'IFrameView',
            meta: { title: 'nav.items.vbenGithub', icon: 'custom:github' },
          },
        ],
      },
    ],
  },
]

/** Demo codes per role, mirroring vben's `MOCK_CODES`. */
export const CODES_BY_ROLE = {
  super: ['AC_100100', 'AC_100110', 'AC_100120', 'AC_100010'],
  admin: ['AC_100010', 'AC_100020', 'AC_100030'],
  user: ['AC_1000001', 'AC_1000002'],
}
