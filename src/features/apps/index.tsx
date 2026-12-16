import { type ChangeEvent, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { SlidersHorizontal, ArrowUpAZ, ArrowDownAZ } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import {
  IconDiscord,
  IconDocker,
  IconFigma,
  IconGithub,
  IconGitlab,
  IconGmail,
  IconMedium,
  IconNotion,
  IconSkype,
  IconSlack,
  IconStripe,
  IconTelegram,
  IconTrello,
  IconWhatsapp,
  IconZoom,
} from '@/assets/brand-icons'
import { appsApi } from '@/lib/api/apps'
import { queryClient } from '@/lib/query-client'
import {
  useTabPageNavigate,
  useTabPageSearch,
} from '@/context/tab-page-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Page } from '@/components/layout/page'

const logoIcons: Record<string, React.ReactNode> = {
  telegram: <IconTelegram />,
  notion: <IconNotion />,
  figma: <IconFigma />,
  trello: <IconTrello />,
  slack: <IconSlack />,
  zoom: <IconZoom />,
  stripe: <IconStripe />,
  gmail: <IconGmail />,
  medium: <IconMedium />,
  skype: <IconSkype />,
  docker: <IconDocker />,
  github: <IconGithub />,
  gitlab: <IconGitlab />,
  discord: <IconDiscord />,
  whatsapp: <IconWhatsapp />,
}

type AppType = 'all' | 'connected' | 'notConnected'

type AppsSearch = {
  filter?: string
  type?: AppType
  sort?: 'asc' | 'desc'
}

export function Apps() {
  const {
    filter = '',
    type = 'all',
    sort: initSort = 'asc',
  } = useTabPageSearch<AppsSearch>()
  const navigate = useTabPageNavigate()
  const { t } = useTranslation()

  const appText: Record<AppType, string> = {
    all: t('apps.all'),
    connected: t('common.actions.connected'),
    notConnected: t('common.actions.notConnected'),
  }

  const [sort, setSort] = useState(initSort)
  const [appType, setAppType] = useState(type)
  const [searchTerm, setSearchTerm] = useState(filter)
  const { data } = useQuery({ queryKey: ['apps'], queryFn: appsApi.list })
  const apps = useMemo(
    () =>
      (data ?? []).map((app) => ({
        id: app.id,
        name: app.name,
        logo: logoIcons[app.logo] ?? null,
        connected: app.connected,
        descKey: app.descriptionKey,
      })),
    [data]
  )

  const toggleConnection = (id: number, connected: boolean) => {
    void appsApi
      .setConnection(id, !connected)
      .then(() => queryClient.invalidateQueries({ queryKey: ['apps'] }))
      .catch(() => toast.error(t('common.toast.error')))
  }

  const filteredApps = [...apps]
    .sort((a, b) =>
      sort === 'asc'
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name)
    )
    .filter((app) =>
      appType === 'connected'
        ? app.connected
        : appType === 'notConnected'
          ? !app.connected
          : true
    )
    .filter((app) => app.name.toLowerCase().includes(searchTerm.toLowerCase()))

  const handleSearch = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value)
    navigate({
      search: (prev) => ({
        ...prev,
        filter: e.target.value || undefined,
      }),
    })
  }

  const handleTypeChange = (value: AppType) => {
    setAppType(value)
    navigate({
      search: (prev) => ({
        ...prev,
        type: value === 'all' ? undefined : value,
      }),
    })
  }

  const handleSortChange = (sort: 'asc' | 'desc') => {
    setSort(sort)
    navigate({ search: (prev) => ({ ...prev, sort }) })
  }

  return (
    <>
      <Page
        title={t('apps.title')}
        description={t('apps.description')}
        fixed
        className='flex flex-1 flex-col'
      >
        <div className='my-4 flex items-end justify-between sm:my-0 sm:items-center'>
          <div className='flex flex-col gap-4 sm:my-4 sm:flex-row'>
            <Input
              placeholder={t('apps.filterPlaceholder')}
              className='h-9 w-40 lg:w-62.5'
              value={searchTerm}
              onChange={handleSearch}
            />
            <Select
              value={appType}
              onValueChange={(value) => {
                if (value) handleTypeChange(value)
              }}
            >
              <SelectTrigger className='w-36'>
                <SelectValue>{appText[appType]}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='all'>{appText.all}</SelectItem>
                <SelectItem value='connected'>{appText.connected}</SelectItem>
                <SelectItem value='notConnected'>
                  {appText.notConnected}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Select
            value={sort}
            onValueChange={(value) => {
              if (value) handleSortChange(value)
            }}
          >
            <SelectTrigger className='w-16'>
              <SelectValue>
                <SlidersHorizontal size={18} />
              </SelectValue>
            </SelectTrigger>
            <SelectContent align='end'>
              <SelectItem value='asc'>
                <div className='flex items-center gap-4'>
                  <ArrowUpAZ size={16} />
                  <span>{t('apps.ascending')}</span>
                </div>
              </SelectItem>
              <SelectItem value='desc'>
                <div className='flex items-center gap-4'>
                  <ArrowDownAZ size={16} />
                  <span>{t('apps.descending')}</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Separator className='shadow-sm' />
        <ul className='faded-bottom no-scrollbar grid gap-4 overflow-auto pt-4 pb-16 md:grid-cols-2 lg:grid-cols-3'>
          {filteredApps.map((app) => (
            <li
              key={app.name}
              className='rounded-lg border p-4 hover:shadow-md'
            >
              <div className='mb-8 flex items-center justify-between'>
                <div
                  className={`flex size-10 items-center justify-center rounded-lg bg-muted p-2`}
                >
                  {app.logo}
                </div>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => toggleConnection(app.id, app.connected)}
                  className={`${app.connected ? 'border border-blue-300 bg-blue-50 hover:bg-blue-100 dark:border-blue-700 dark:bg-blue-950 dark:hover:bg-blue-900' : ''}`}
                >
                  {app.connected
                    ? t('common.actions.connected')
                    : t('common.actions.connect')}
                </Button>
              </div>
              <div>
                <h2 className='mb-1 font-semibold'>{app.name}</h2>
                <p className='line-clamp-2 text-gray-500'>{t(app.descKey)}</p>
              </div>
            </li>
          ))}
        </ul>
      </Page>
    </>
  )
}
