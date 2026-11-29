import { Bell, Cake, CreditCard, Download } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

type OverviewItem = {
  icon: React.ElementType
  titleKey: string
  totalTitleKey: string
  totalValue: number
  value: number
}

// Mirrors vben's `AnalysisOverview` items on the analytics dashboard.
const overviewItems: OverviewItem[] = [
  {
    icon: CreditCard,
    titleKey: 'dashboard.analyticsPage.overview.users',
    totalTitleKey: 'dashboard.analyticsPage.overview.totalUsers',
    totalValue: 120_000,
    value: 2000,
  },
  {
    icon: Cake,
    titleKey: 'dashboard.analyticsPage.overview.visits',
    totalTitleKey: 'dashboard.analyticsPage.overview.totalVisits',
    totalValue: 500_000,
    value: 20_000,
  },
  {
    icon: Download,
    titleKey: 'dashboard.analyticsPage.overview.downloads',
    totalTitleKey: 'dashboard.analyticsPage.overview.totalDownloads',
    totalValue: 120_000,
    value: 8000,
  },
  {
    icon: Bell,
    titleKey: 'dashboard.analyticsPage.overview.usage',
    totalTitleKey: 'dashboard.analyticsPage.overview.totalUsage',
    totalValue: 50_000,
    value: 5000,
  },
]

export function AnalysisOverview() {
  const { t } = useTranslation()

  return (
    <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4'>
      {overviewItems.map((item) => {
        const Icon = item.icon

        return (
          <Card key={item.titleKey} className='w-full gap-4'>
            <CardHeader>
              <CardTitle className='text-xl'>{t(item.titleKey)}</CardTitle>
            </CardHeader>
            <CardContent className='flex items-center justify-between'>
              <span className='text-xl'>{item.value.toLocaleString()}</span>
              <Icon className='size-8 shrink-0 text-muted-foreground' />
            </CardContent>
            <CardFooter className='justify-between text-sm text-muted-foreground'>
              <span>{t(item.totalTitleKey)}</span>
              <span>{item.totalValue.toLocaleString()}</span>
            </CardFooter>
          </Card>
        )
      })}
    </div>
  )
}
