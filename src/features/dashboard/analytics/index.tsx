import { useTranslation } from 'react-i18next'
import { Main } from '@/components/layout/main'
import { AnalysisChartCard } from './components/analysis-chart-card'
import { AnalysisChartsTabs } from './components/analysis-charts-tabs'
import { AnalysisOverview } from './components/analysis-overview'
import { AnalyticsTrends } from './components/analytics-trends'
import { AnalyticsVisits } from './components/analytics-visits'
import { AnalyticsVisitsData } from './components/analytics-visits-data'
import { AnalyticsVisitsSales } from './components/analytics-visits-sales'
import { AnalyticsVisitsSource } from './components/analytics-visits-source'

/**
 * Analytics dashboard page, mirroring vben's `views/dashboard/analytics`:
 * overview cards, tabbed traffic charts, then visits data / source / sales.
 */
export function AnalyticsDashboard() {
  const { t } = useTranslation()

  return (
    <>
      <Main className='flex flex-col gap-5'>
        <AnalysisOverview />

        <AnalysisChartsTabs
          tabs={[
            {
              label: t('dashboard.analyticsPage.tabs.trends'),
              value: 'trends',
              content: <AnalyticsTrends />,
            },
            {
              label: t('dashboard.analyticsPage.tabs.visits'),
              value: 'visits',
              content: <AnalyticsVisits />,
            },
          ]}
        />

        <div className='flex w-full flex-col md:flex-row'>
          <AnalysisChartCard
            title={t('dashboard.analyticsPage.chartCards.visitsData')}
            className='md:me-4 md:w-1/3'
          >
            <AnalyticsVisitsData />
          </AnalysisChartCard>
          <AnalysisChartCard
            title={t('dashboard.analyticsPage.chartCards.visitsSource')}
            className='mt-5 md:mt-0 md:me-4 md:w-1/3'
          >
            <AnalyticsVisitsSource />
          </AnalysisChartCard>
          <AnalysisChartCard
            title={t('dashboard.analyticsPage.chartCards.visitsSales')}
            className='mt-5 md:mt-0 md:w-1/3'
          >
            <AnalyticsVisitsSales />
          </AnalysisChartCard>
        </div>
      </Main>
    </>
  )
}
