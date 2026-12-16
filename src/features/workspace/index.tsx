import { useNavigate } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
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
import { dashboardApi } from '@/lib/api/dashboard'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { sidebarData } from '@/components/layout/data/sidebar-data'
import { Main } from '@/components/layout/main'
import { useAuthStore } from '@/stores/auth-store'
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

const projectIcons: Record<string, React.ElementType> = {
  github: IconGithub,
  triangle: Triangle,
  'file-code': FileCode2,
  hexagon: Hexagon,
  atom: Atom,
  braces: Braces,
}

const quickNavIcons: Record<string, React.ElementType> = {
  home: House,
  dashboard: LayoutDashboard,
  apps: Layers,
  settings: Settings,
  users: KeyRound,
  tasks: ChartColumn,
}

export function Workspace() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const sessionUser = useAuthStore((state) => state.auth.user)
  const { data } = useQuery({
    queryKey: ['workspace'],
    queryFn: dashboardApi.workspace,
  })

  const name =
    sessionUser?.realName || sessionUser?.username || sidebarData.user.name
  const avatar = sessionUser?.avatar || sidebarData.user.avatar

  const projectItems: WorkbenchProjectItem[] = (data?.projects ?? []).map(
    (project) => ({
      color: project.color,
      content: project.content,
      date: project.date,
      group: project.group,
      icon: projectIcons[project.icon] ?? Layers,
      title: project.title,
      url: project.url ?? undefined,
    })
  )

  const quickNavItems: WorkbenchQuickNavItem[] = (data?.quickNav ?? []).map(
    (item) => ({
      color: item.color,
      icon: quickNavIcons[item.key] ?? Layers,
      title: t(item.title),
      url: item.url,
    })
  )

  const todoItems: WorkbenchTodoItem[] = data?.todos ?? []

  const trendItems: WorkbenchTrendItem[] = (data?.trends ?? []).map((trend) => ({
    avatar: trend.avatar,
    content: <span>{trend.content}</span>,
    date: trend.date,
    title: trend.title,
  }))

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
          avatar={avatar}
          name={name}
          title={t('dashboard.workspace.greeting', { name })}
          description={t('dashboard.workspace.weather')}
          stats={[
            { key: 'todo', value: data?.stats.todo ?? '0/0' },
            { key: 'project', value: data?.stats.project ?? '0' },
            { key: 'team', value: data?.stats.team ?? '0' },
          ]}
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
                <VisitsSourceChart items={data?.visitsSource} />
              </CardContent>
            </Card>
          </div>
        </div>
      </Main>
    </>
  )
}
