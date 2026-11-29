import { useNavigate } from '@tanstack/react-router'
import {
  Atom,
  Braces,
  ChartColumn,
  FileCode2,
  Hexagon,
  House,
  KeyRound,
  Layers,
  LayoutDashboard,
  Settings,
  Triangle,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { IconGithub } from '@/assets/brand-icons'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { sidebarData } from '@/components/layout/data/sidebar-data'
import { Main } from '@/components/layout/main'
import { VisitsSourceChart } from './components/visits-source-chart'
import { WorkbenchHeader } from './components/workbench-header'
import { WorkbenchProject } from './components/workbench-project'
import { WorkbenchQuickNav } from './components/workbench-quick-nav'
import { WorkbenchTodo } from './components/workbench-todo'
import { WorkbenchTrends } from './components/workbench-trends'
import type {
  WorkbenchProjectItem,
  WorkbenchQuickNavItem,
  WorkbenchTodoItem,
  WorkbenchTrendItem,
} from './types'

/**
 * Dashboard workbench page, mirroring vben's `views/dashboard/workspace`:
 * greeting header, project grid / activity feed on the left, and quick nav /
 * todo / visits source on the right.
 */
export function Workspace() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const user = sidebarData.user

  const projectItems: WorkbenchProjectItem[] = [
    {
      color: '',
      content: '不要等待机会，而要创造机会。',
      date: '2021-04-01',
      group: '开源组',
      icon: IconGithub,
      title: 'Github',
      url: 'https://github.com',
    },
    {
      color: '#3fb27f',
      content: '现在的你决定将来的你。',
      date: '2021-04-01',
      group: '算法组',
      icon: Triangle,
      title: 'Vue',
      url: 'https://vuejs.org',
    },
    {
      color: '#e18525',
      content: '没有什么才能比努力更重要。',
      date: '2021-04-01',
      group: '上班摸鱼',
      icon: FileCode2,
      title: 'Html5',
      url: 'https://developer.mozilla.org/zh-CN/docs/Web/HTML',
    },
    {
      color: '#bf0c2c',
      content: '热情和欲望可以突破一切难关。',
      date: '2021-04-01',
      group: 'UI',
      icon: Hexagon,
      title: 'Angular',
      url: 'https://angular.io',
    },
    {
      color: '#00d8ff',
      content: '健康的身体是实现目标的基石。',
      date: '2021-04-01',
      group: '技术牛',
      icon: Atom,
      title: 'React',
      url: 'https://reactjs.org',
    },
    {
      color: '#EBD94E',
      content: '路是走出来的，而不是空想出来的。',
      date: '2021-04-01',
      group: '架构组',
      icon: Braces,
      title: 'Js',
      url: 'https://developer.mozilla.org/zh-CN/docs/Web/JavaScript',
    },
  ]

  const quickNavItems: WorkbenchQuickNavItem[] = [
    {
      color: '#1fdaca',
      icon: House,
      title: t('common.breadcrumb.home'),
      url: '/',
    },
    {
      color: '#bf0c2c',
      icon: LayoutDashboard,
      title: t('nav.items.dashboard'),
      url: '/',
    },
    {
      color: '#e18525',
      icon: Layers,
      title: t('nav.items.apps'),
      url: '/apps',
    },
    {
      color: '#3fb27f',
      icon: Settings,
      title: t('nav.items.settings'),
      url: '/settings',
    },
    {
      color: '#4daf1bc9',
      icon: KeyRound,
      title: t('nav.items.users'),
      url: '/users',
    },
    {
      color: '#00d8ff',
      icon: ChartColumn,
      title: t('nav.items.tasks'),
      url: '/tasks',
    },
  ]

  const todoItems: WorkbenchTodoItem[] = [
    {
      completed: false,
      content: '审查最近提交到Git仓库的前端代码，确保代码质量和规范。',
      date: '2024-07-30 11:00:00',
      title: '审查前端代码提交',
    },
    {
      completed: true,
      content: '检查并优化系统性能，降低CPU使用率。',
      date: '2024-07-30 11:00:00',
      title: '系统性能优化',
    },
    {
      completed: false,
      content: '进行系统安全检查，确保没有安全漏洞或未授权的访问。',
      date: '2024-07-30 11:00:00',
      title: '安全检查',
    },
    {
      completed: false,
      content: '更新项目中的所有npm依赖包，确保使用最新版本。',
      date: '2024-07-30 11:00:00',
      title: '更新项目依赖',
    },
    {
      completed: false,
      content: '修复用户报告的页面UI显示问题，确保在不同浏览器中显示一致。',
      date: '2024-07-30 11:00:00',
      title: '修复UI显示问题',
    },
  ]

  const trendItems: WorkbenchTrendItem[] = [
    {
      avatar: '威',
      content: (
        <span>
          在 <a className='text-primary'>开源组</a> 创建了项目{' '}
          <a className='text-primary'>Vue</a>
        </span>
      ),
      date: '刚刚',
      title: '威廉',
    },
    {
      avatar: '艾',
      content: (
        <span>
          关注了 <a className='text-primary'>威廉</a>
        </span>
      ),
      date: '1个小时前',
      title: '艾文',
    },
    {
      avatar: '克',
      content: (
        <span>
          发布了 <a className='text-primary'>个人动态</a>
        </span>
      ),
      date: '1天前',
      title: '克里斯',
    },
    {
      avatar: 'Vb',
      content: (
        <span>
          发表文章 <a className='text-primary'>如何编写一个Vite插件</a>
        </span>
      ),
      date: '2天前',
      title: 'Vben',
    },
    {
      avatar: '威',
      content: (
        <span>
          回复了 <a className='text-primary'>杰克</a> 的问题{' '}
          <a className='text-primary'>如何进行项目优化？</a>
        </span>
      ),
      date: '3天前',
      title: '皮特',
    },
    {
      avatar: '艾',
      content: (
        <span>
          关闭了问题 <a className='text-primary'>如何运行项目</a>
        </span>
      ),
      date: '1周前',
      title: '杰克',
    },
    {
      avatar: '克',
      content: (
        <span>
          发布了 <a className='text-primary'>个人动态</a>
        </span>
      ),
      date: '1周前',
      title: '威廉',
    },
    {
      avatar: 'Vb',
      content: (
        <span>
          推送了代码到 <a className='text-primary'>Github</a>
        </span>
      ),
      date: '2021-04-01 20:00',
      title: '威廉',
    },
    {
      avatar: 'Vb',
      content: (
        <span>
          发表文章 <a className='text-primary'>如何编写使用 Admin Vben</a>
        </span>
      ),
      date: '2021-03-01 20:00',
      title: 'Vben',
    },
  ]

  function open(url?: string) {
    if (!url) return
    if (url.startsWith('http')) {
      window.open(url, '_blank', 'noopener,noreferrer')
      return
    }
    void navigate({ to: url })
  }

  return (
    <>
      <Main className='flex flex-col gap-5'>
        <WorkbenchHeader
          avatar={user.avatar}
          name={user.name}
          title={t('dashboard.workspace.greeting', { name: user.name })}
          description={t('dashboard.workspace.weather')}
        />

        <div className='flex flex-col lg:flex-row'>
          <div className='w-full lg:w-3/5 lg:pe-4'>
            <WorkbenchProject
              title={t('dashboard.workspace.project')}
              items={projectItems}
              onClick={(item) => open(item.url)}
            />
            <WorkbenchTrends
              title={t('dashboard.workspace.trends')}
              items={trendItems}
              className='mt-5'
            />
          </div>
          <div className='mt-5 w-full lg:mt-0 lg:w-2/5'>
            <WorkbenchQuickNav
              title={t('dashboard.workspace.quickNav')}
              items={quickNavItems}
              onClick={(item) => open(item.url)}
            />
            <WorkbenchTodo
              title={t('dashboard.workspace.todo')}
              items={todoItems}
              className='mt-5'
            />
            <Card className='mt-5 gap-0'>
              <CardHeader className='pb-6'>
                <CardTitle className='text-lg'>
                  {t('dashboard.workspace.visitsSource.title')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <VisitsSourceChart />
              </CardContent>
            </Card>
          </div>
        </div>
      </Main>
    </>
  )
}
