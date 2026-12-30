# Vben Admin React

**[vue-vben-admin](https://github.com/vbenjs/vue-vben-admin) 的 React 版本。**

本项目以 [vue-vben-admin](https://github.com/vbenjs/vue-vben-admin) 为唯一参考基准，用 React 19 + TanStack Router + shadcn/ui 从零实现它的布局体系、偏好设置与交互细节，目标是 **1:1 对齐**：相同的布局预设、相同的默认值、相同的边界行为。

- 上游项目：[vbenjs/vue-vben-admin](https://github.com/vbenjs/vue-vben-admin)（Vue 3 · Vite · Ant Design Vue）
- 本项目：React 生态下的等价实现，**非官方移植**，与 vbenjs 团队无隶属关系
- 起点：[satnaing/shadcn-admin](https://github.com/satnaing/shadcn-admin) 的脚手架，界面与交互已按 vben 重做

![界面预览](public/images/vben-admin-react.png)

<sub>默认布局 `sidebar-nav`、浅色主题。示例品牌与演示数据沿用 shadcn-admin，与布局复刻无关。</sub>

## 为什么会有这个项目

vue-vben-admin 是一个成熟的 Vue 中后台框架，但 React 生态里缺少行为和偏好体系同样完整的对应物。本项目把 vben 的「应用外壳」完整搬到了 React：

- 严格只参考 `apps/web-antd`、`packages/effects/layouts`、`packages/@core/preferences`，不参考 `web-ele` / `web-naive` 等其他 UI 分支；
- 布局尺寸、间距、断点、默认值、偏好项的禁用逻辑都按源码逐项对齐（例如 header 50px、tabbar 38px、mixed-nav 的品牌区与吸顶头部）；
- 用 shadcn/ui + Base UI 重写组件层，不引入 Ant Design，也不使用 Vue/Vben 的运行时。

## 功能

**布局体系**

- 7 种布局预设：`sidebar-nav`、`sidebar-mixed-nav`、`header-nav`、`header-sidebar-nav`、`mixed-nav`、`header-mixed-nav`、`full-content`，与 vben 的 `app.layout` 一一对应；
- 细分偏好：固定头部 / 固定页脚、内容宽度（wide / compact）、圆角导航、侧栏折叠（offcanvas / icon / none）、悬停展开、拖拽调整宽度、折叠显示标题、自动激活子菜单、双列菜单、`navigation.split` 等；
- 桌面端与移动端分别适配：移动端抽屉侧栏、紧凑品牌区、折叠按钮位置与 vben 保持一致。

**偏好设置**

- 设置抽屉分为「外观 / 布局 / 快捷键 / 通用 / Antd 拓展」五个分区，默认值、区块置灰规则、重置逻辑与 `@core/preferences` 对齐；「Antd 拓展」对应 vben web-antd 的 `preferencesExtension`（业务偏好：表单全屏、租户模式、默认分页条数、报表默认标题）；
- 支持复制偏好设置、清除缓存并退出登录、偏好项持久化（localStorage / cookie）。

**多页签与缓存**

- 页签以 `fullPath` 为 key（同路由不同 query 各自独立），支持固定、右键菜单（关闭其他 / 关闭全部 / 最大化 / 刷新）、拖拽排序、溢出滚动；
- keepAlive 缓存页面实例与滚动位置；iframe 页签按页独立保活；
- 页签标题按导航树解析并随语言切换，固定页签（首页、分析页）与 vben 的 `meta.affixTab` 路由保持一致。

**主题与视觉**

- 浅色 / 深色 / 跟随系统，深色侧边栏、深色子菜单、深色顶栏；
- 多套主题色预设 + 自定义主色，字号与圆角可调；
- 水印、页脚、回到顶部、页面切换动画、顶部加载进度条。

**应用能力**

- 中英文双语（i18next），语言持久化并同步 `<html lang>`；
- 全局搜索面板（搜索历史、上下键选择、回车跳转）、快捷键设置、通知、全屏、刷新、面包屑、用户下拉、锁屏与解锁；
- 全局快捷键：`Alt + L` 锁屏、`Alt + Q` 退出登录、`Alt + P` 打开偏好设置，可在偏好设置中逐项开关；
- 访问控制：`super` / `admin` / `user` 三种角色决定菜单可见项，路由守卫拦截未登录访问并记住目标地址，越权访问落到 403；`AccessControl` 按角色或权限码控制按钮级渲染；
- 菜单 meta 与 vben 同名同义：`hideInMenu`、`hideChildrenInMenu`、`hideInTab`、`hideInBreadcrumb`、`affixTab`、`activeIcon`、`order`、`maxNumOfOpenTab`（按路由 `name` 分组，超限时关闭第一个同路由页签）、`ignoreAccess` 均作用于菜单、页签、面包屑与路由守卫；
- `app.accessMode` 支持 `frontend` / `backend` / `mixed`：`backend` 由 `/menu/all` 决定菜单与可路由范围（返回值以外的路径一律 404，`menuVisibleWithForbidden` 的入口保留在菜单但访问落 403）；`mixed` 在角色之外再校验账号的权限码（菜单与路由同时生效）。三种模式均可在「通用」分区切换，另有「权限演示」页展示当前角色与权限码；
- 登录过期处理：`app.loginExpiredMode` 支持 `page`（跳转登录页）与 `modal`（当前页弹出重新登录窗口），可在「通用」分区切换；开启 `app.enableRefreshToken` 时先静默续期，失败再走上述模式；
- 偏好设置：对齐 vben 的 `app.enablePreferences`（关闭后隐藏设置入口，`Alt + P` 仍可打开）、`app.zIndex`（布局骨架与弹层的基准层级：header `zIndex + mixedNav`、sidebar `zIndex ± 1 + mixedNav`、footer / mask `zIndex`、弹层 `zIndex + 800`，默认 200 / 1000）、`colorGrayMode` / `colorWeakMode`；主题色由主色生成 50–950 色阶并写入 `--primary-50 … --primary-950`；
- 登录 / 注册 / 忘记密码 / OTP / 二维码登录 / 验证码登录，5 个错误页；
- 仪表盘、分析页、工作台、任务、应用、聊天、用户、个人设置、关于等示例页面；
- 「Vben 项目」子菜单与 vben 的 `VbenProject` 路由一致：项目文档、GitHub 以及 Antdv Next / Naive UI / TDesign Vue / Element Plus 四个预览入口（均以 iframe 页签打开，后端菜单同源下发）；
- 无障碍：跳转主内容、键盘导航、`aria-*` 标注、可见焦点环。

**工程质量**

- TypeScript 严格模式、oxlint、Prettier（含 Tailwind class 排序）；
- Vitest Browser Mode + Playwright 组件测试（真实 Chromium 渲染）；
- Knip 检查未使用依赖与导出。

## 技术栈

| 领域       | 选型                                                                                                             |
| ---------- | ---------------------------------------------------------------------------------------------------------------- |
| 框架       | [React 19](https://react.dev)                                                                                    |
| 路由       | [TanStack Router](https://tanstack.com/router)（文件式路由、类型安全的 search params）                           |
| 数据       | [TanStack Query](https://tanstack.com/query) · [TanStack Table](https://tanstack.com/table)                      |
| UI         | [shadcn/ui](https://ui.shadcn.com) · [Base UI](https://base-ui.com) · [Tailwind CSS v4](https://tailwindcss.com) |
| 状态       | [Zustand](https://zustand.docs.pmnd.rs)（含 persist 中间件）                                                     |
| 表单与校验 | React Hook Form · Zod                                                                                            |
| 国际化     | i18next · react-i18next                                                                                          |
| 图表       | [Recharts](https://recharts.org)                                                                                 |
| 图标       | [Lucide](https://lucide.dev) · [Tabler](https://tabler.io/icons)（品牌图标）                                     |
| 构建       | [Vite](https://vite.dev)                                                                                         |
| 测试       | Vitest（Browser Mode）· Playwright                                                                               |
| 代码质量   | oxlint · Prettier · Knip · TypeScript                                                                            |

## 快速开始

环境要求：Node.js >= 20.19、pnpm >= 10。

```bash
# 安装依赖
pnpm install

# 启动开发服务器（默认 http://localhost:5173）
pnpm dev

# 生产构建 + 本地预览
pnpm build
pnpm preview
```

常用脚本：

| 命令                        | 说明                         |
| --------------------------- | ---------------------------- |
| `pnpm dev`                  | 启动 Vite 开发服务器         |
| `pnpm build`                | 类型检查（`tsc -b`）并构建   |
| `pnpm preview`              | 预览构建产物                 |
| `pnpm lint`                 | oxlint 检查                  |
| `pnpm test`                 | 以无头 Chromium 运行全部测试 |
| `pnpm test:ui`              | 打开 Vitest UI               |
| `pnpm test:browser:install` | 安装测试所需的 Chromium      |
| `pnpm format`               | Prettier 格式化              |
| `pnpm knip`                 | 检查未使用的文件、依赖与导出 |

首次运行测试前需要安装浏览器：

```bash
pnpm test:browser:install
```

演示账号（由 `shadcn-admin-api` 种子数据提供，密码均为 `12345678`）：

| 账号              | 角色              | 可见范围                                       |
| ----------------- | ----------------- | ---------------------------------------------- |
| super@example.com | `super`           | 全部菜单，包含「示例」与 vben 项目入口         |
| admin@example.com | `admin`           | 用户管理；「设置」保留入口但访问落 403         |
| user@example.com  | `user` / `manager`| 日常页面，看不到用户管理与「设置」             |

后端默认开启，菜单与业务数据全部来自 `../shadcn-admin-api`（Axum + sea-orm + sa-token）。启动方式见下方「真实后端」。

环境变量（可选）：复制 `.env.example` 为 `.env`，填入 `VITE_CLERK_PUBLISHABLE_KEY` 后可体验 Clerk 登录示例；不配置时其余页面不受影响。

## 目录结构

```text
src/
├── assets/          品牌标识与自定义图标
├── components/      通用组件
│   ├── layout/      头部、侧栏、页签、主内容区、页脚
│   └── ui/          shadcn/ui 组件
├── context/         布局与页签上下文
├── features/        按页面域组织的业务组件
├── hooks/           自定义 hooks
├── lib/             布局预设、主题色、页签缓存、工具函数
├── locales/lang/    中英文文案
├── routes/          TanStack Router 文件路由
├── stores/          Zustand 状态（偏好、页签、锁屏、水印等）
├── styles/          全局样式与主题变量
└── main.tsx         应用入口
```

## 与 vue-vben-admin 的对应关系

| vue-vben-admin                       | 本项目                                                                  |
| ------------------------------------ | ----------------------------------------------------------------------- |
| `apps/web-antd/src/layouts`          | `src/components/layout`                                                 |
| `packages/effects/layouts/src/basic` | `src/components/layout/authenticated-layout.tsx`                        |
| `packages/@core/preferences`         | `src/components/config-drawer.tsx` + `src/stores/*-preference-store.ts` |
| `@vben/stores`（Pinia）              | `src/stores`（Zustand + persist）                                       |
| `@vben/access`（角色与路由守卫）     | `src/lib/access.ts` + `src/routes/_authenticated/route.tsx`             |
| `@vben-core/shared/color`（色阶）    | `src/lib/color-palette.ts`                                              |
| 路由 `meta`（菜单 / 页签 / 面包屑）  | `src/lib/nav-meta.ts` + `src/components/layout/types.ts`                |
| `@vben/router`（vue-router）         | `src/routes`（TanStack Router 文件路由）                                |
| `@vben/locales`（vue-i18n）          | `src/locales`（i18next）                                                |
| `@vben-core/shadcn-ui`               | `src/components/ui`（shadcn/ui + Base UI）                              |
| `generateRoutesByBackend`            | `src/lib/menu-adapter.ts`                                               |
| `fetchMenuListAsync`（`/menu/all`）  | `src/lib/menu-api.ts` + `src/stores/menu-store.ts`                      |
| `apps/backend-mock`                  | `../shadcn-admin-api`（Axum + sea-orm，真实菜单与业务数据）             |
| `preferences.ts` 默认值              | `src/context/layout-provider.tsx`、`src/lib/layout-presets.ts`          |

## 后端菜单接口（`app.accessMode = backend`）

这种模式下菜单、标题、图标、排序与 `meta` 全部由服务端下发，客户端不再按角色过滤，只做「树 → 导航模型」的转换，对应 vben 的 `generateRoutesByBackend`。

```http
GET {VITE_API_BASE_URL}/menu/all
Authorization: Bearer <token>
```

响应沿用 vben 的 envelope：`{ "code": 0, "data": [ ... ], "message": "ok" }`。节点字段与 vben 的 `RouteRecordStringComponent` 一致：

| 字段        | 说明                                                                                       |
| ----------- | ------------------------------------------------------------------------------------------ |
| `name`      | 路由名，相同名字表示同一条路由                                                             |
| `path`      | 根节点用绝对路径，子节点可相对父级（`analytics` → `/dashboard/analytics`）                 |
| `component` | 组件路径声明；React 侧按本地路由表解析，未知路径由路由自身的 404 兜底                      |
| `meta`      | `title` / `icon` / `activeIcon` / `order` / `affixTab` / `hideInMenu` 等，与 vben 同名同义 |
| `children`  | 子节点；根级 catalog 渲染为侧栏分组                                                        |

行为差异值得一提：

- 菜单树之外的路径直接 404（`notFound()`），不再落到 403——服务端没有下发的路由等于不存在；
- `meta.menuVisibleWithForbidden` 的入口保留在菜单里，点进去是 403，用于「我看到了但需要申请权限」；
- 菜单请求 401 会清空会话并跳登录页，其它失败交给路由错误页，不会退化成空菜单；
- 切换账号或退出登录会清空菜单缓存，避免沿用上一个账号的树。

### 真实后端

菜单与业务接口由 `../shadcn-admin-api` 提供，`pnpm dev` / `pnpm preview` 通过 Vite 代理把 `/api` 转发到 `http://127.0.0.1:8080`。

```bash
cd ../shadcn-admin-api
cargo run            # 默认 sqlite://shadcn-admin.db，首次启动自动建表并写入种子数据
```

常用环境变量（后端）：

| 变量               | 默认值                                             | 说明                                         |
| ------------------ | -------------------------------------------------- | -------------------------------------------- |
| `DATABASE_URL`     | `sqlite://shadcn-admin.db?mode=rwc`                 | 生产可换成 `postgres://user:pass@host/db`    |
| `SERVER_ADDR`      | `127.0.0.1:8080`                                    | 监听地址                                     |
| `CORS_ORIGINS`     | 本地 5173 / 4173                                    | 逗号分隔的浏览器来源                         |
| `SA_TOKEN_TIMEOUT` | `86400`                                             | 会话秒数，读取请求时自动续期                 |
| `EXPOSE_DEV_CODES` | `true`                                              | 开发环境在响应里返回 OTP / 短信验证码        |
| `SEED_DATA`        | `true`                                              | 空库时写入演示数据                           |

前端默认使用 `backend` 访问模式，菜单树来自 `menus` / `role_menus`，按账号角色过滤；`admin` 能看到「设置」但打开是 403，`user` 看不到「用户」且 `/users` 直接 404。

已接入的真实数据：登录 / 注册 / 忘记密码 / OTP / 短信验证码 / 扫码登录、动态菜单、用户 CRUD、任务 CRUD 与 CSV 导入、应用连接状态、聊天会话与发送消息、通知已读 / 删除 / 清空、分析页与工作台数据、个人资料与设置、权限码。

> 演示环境下 OTP 与短信验证码会通过 `devCode` 字段直接返回；生产部署时设置 `EXPOSE_DEV_CODES=false` 并接入邮件 / 短信服务。

## 当前进度与已知差异

已对齐：布局预设与尺寸、偏好设置抽屉（含 Antd 拓展 / 业务偏好）、多页签与 keepAlive、头部部件（面包屑、搜索、通知、全屏、语言、主题、锁屏、用户菜单）、主题变量、界面层级（`app.zIndex` 派生 header / sidebar / footer / mask / 弹层）、锁屏弹窗、错误页与认证页、角色菜单过滤与路由守卫、三种访问模式（后端下发的菜单与对应的 404 / 403 语义）、登录过期弹窗、「Vben 项目」的文档 / GitHub / 四个预览入口。

仍在推进或有意的差异：

- 角色、菜单与业务数据均来自 `shadcn-admin-api`；会话 token 由 sa-token 下发并存入 cookie，刷新后仍保留；
- sa-token 默认使用内存存储，重启后端会要求重新登录；多实例部署需切换到 Redis 或数据库存储；
- 登录过期先调用 `/auth/refresh` 续期，失败后按 `loginExpiredMode` 展示 `page` / `modal`；本地 `exp` 计时仍保留，用于提前触发；
- OTP / 短信登录没有接邮件与短信网关，演示环境通过 `devCode` 返回验证码；扫码登录需要已登录会话在同一个 API 上确认，页面提供「使用当前账号确认」按钮便于本地验证；
- 未移植 vben playground 的示例页（表单、表格、验证码、弹窗、cropper、tiptap 等组件演示，以及用户 / 角色 / 菜单 / 部门 / 字典等系统管理页）；
- 组件层基于 shadcn/ui，DOM 结构与 class 命名和 vben 不同，视觉与交互以对齐为准；
- 主题色已由主色生成 50–950 色阶（`--primary-50 … --primary-950`），但基础 token 仍沿用 shadcn 命名（`--primary` / `--ring`）；
- 弹层层级取 `app.zIndex + 800`（默认 1000，与 Ant Design 弹层默认值一致），保证调高基准层级后弹层仍在布局骨架之上。

## 致谢

- [vue-vben-admin](https://github.com/vbenjs/vue-vben-admin)：布局、偏好与交互的参考来源；
- [shadcn-admin](https://github.com/satnaing/shadcn-admin)：项目脚手架与初始页面；
- [shadcn/ui](https://ui.shadcn.com)、[Base UI](https://base-ui.com)、[TanStack](https://tanstack.com)：组件与基础设施。

## License

[MIT](./LICENSE)。vue-vben-admin 与 shadcn-admin 同样以 MIT 协议开源；本项目的布局、偏好与交互设计源自 vue-vben-admin（Copyright © vbenjs），脚手架部分源自 shadcn-admin（Copyright © Sat Naing）。
