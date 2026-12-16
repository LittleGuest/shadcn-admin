import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { dashboardApi } from '@/lib/api/dashboard'
import { Main } from '@/components/layout/main'
import { AnalysisChartCard } from './components/analysis-chart-card'
import { AnalysisChartsTabs } from './components/analysis-charts-tabs'
import { AnalysisOverview } from './components/analysis-overview'
import { AnalyticsTrends } from './components/analytics-trends'
import { AnalyticsVisits } from './components/analytics-visits'
import { AnalyticsVisitsData } from './components/analytics-visits-data'
import { AnalyticsVisitsSales } from './components/analytics-visits-sales'
import { AnalyticsVisitsSource } from './components/analytics-visits-source'

export function AnalyticsDashboard() {
  const { t } = useTranslation()
  const { data } = useQuery({
    queryKey: ['analytics'],
    queryFn: dashboardApi.analytics,
  })

  return (
    <>
      <Main className='flex flex-col gap-5'>
        <AnalysisOverview items={data?.overview} />

        <AnalysisChartsTabs
          tabs={[
            {
              label: t('dashboard.analyticsPage.tabs.trends'),
              value: 'trends',
              content: <AnalyticsTrends series={data?.trends} />,
            },
            {
              label: t('dashboard.analyticsPage.tabs.visits'),
              value: 'visits',
              content: <AnalyticsVisits monthly={data?.monthlyVisits} />,
            },
          ]}
        />

        <div className='flex w-full flex-col md:flex-row'>
          <AnalysisChartCard
            title={t('dashboard.analyticsPage.chartCards.visitsData')}
            className='md:me-4 md:w-1/3'
          >
            <AnalyticsVisitsData radar={data?.visitsData} />
          </AnalysisChartCard>
          <AnalysisChartCard
            title={t('dashboard.analyticsPage.chartCards.visitsSource')}
            className='mt-5 md:mt-0 md:me-4 md:w-1/3'
          >
            <AnalyticsVisitsSource items={data?.visitsSource} />
          </AnalysisChartCard>
          <AnalysisChartCard
            title={t('dashboard.analyticsPage.chartCards.visitsSales')}
            className='mt-5 md:mt-0 md:w-1/3'
          >
            <AnalyticsVisitsSales items={data?.visitsSales} />
          </AnalysisChartCard>
        </div>
      </Main>
    </>
  )
}
