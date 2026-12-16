import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'

const INDICATORS = [
  'web',
  'mobile',
  'ipad',
  'client',
  'thirdParty',
  'other',
] as const

const VISITS = [90, 50, 86, 40, 50, 20]
const TRENDS = [70, 75, 70, 76, 20, 85]

export function AnalyticsVisitsData({
  radar,
}: {
  radar?: { indicators: string[]; visits: number[]; trends: number[] }
}) {
  const { t } = useTranslation()

  const data = useMemo(() => {
    const indicators = radar?.indicators ?? INDICATORS
    return indicators.map((indicator, index) => ({
      subject: t(`dashboard.analyticsPage.radar.${indicator}`),
      trend: (radar?.trends ?? TRENDS)[index],
      visit: (radar?.visits ?? VISITS)[index],
    }))
  }, [radar, t])

  return (
    <ResponsiveContainer width='100%' height={300}>
      <RadarChart data={data} outerRadius='60%'>
        <PolarGrid />
        <PolarAngleAxis dataKey='subject' fontSize={12} />
        <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
        <Tooltip />
        <Legend verticalAlign='bottom' />
        <Radar
          name={t('dashboard.analyticsPage.radar.visit')}
          dataKey='visit'
          stroke='#b6a2de'
          fill='#b6a2de'
          fillOpacity={0.6}
        />
        <Radar
          name={t('dashboard.analyticsPage.radar.trend')}
          dataKey='trend'
          stroke='#5ab1ef'
          fill='#5ab1ef'
          fillOpacity={0.6}
        />
      </RadarChart>
    </ResponsiveContainer>
  )
}
