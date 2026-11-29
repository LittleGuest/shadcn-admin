import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'

const COLORS = ['#5ab1ef', '#b6a2de', '#67e0e3', '#2ec7c9']

/** Visits sales rose chart, mirroring vben's `AnalyticsVisitsSales`. */
export function AnalyticsVisitsSales() {
  const { t } = useTranslation()

  const data = useMemo(
    () =>
      [
        {
          name: t('dashboard.analyticsPage.sales.outsourcing'),
          value: 500,
        },
        { name: t('dashboard.analyticsPage.sales.custom'), value: 310 },
        {
          name: t('dashboard.analyticsPage.sales.techSupport'),
          value: 274,
        },
        { name: t('dashboard.analyticsPage.sales.remote'), value: 400 },
      ].sort((a, b) => a.value - b.value),
    [t]
  )

  return (
    <ResponsiveContainer width='100%' height={300}>
      <PieChart>
        <Pie
          data={data}
          dataKey='value'
          nameKey='name'
          outerRadius='80%'
          cornerRadius={10}
          strokeWidth={2}
        >
          {data.map((entry, index) => (
            <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  )
}
