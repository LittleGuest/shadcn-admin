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

export function AnalyticsVisitsSales({
  items,
}: {
  items?: Array<{ key: string; value: number }>
}) {
  const { t } = useTranslation()

  const data = useMemo(
    () =>
      (items && items.length > 0
        ? items
        : [
            { key: 'outsourcing', value: 500 },
            { key: 'custom', value: 310 },
            { key: 'techSupport', value: 274 },
            { key: 'remote', value: 400 },
          ]
      )
        .map((item) => ({
          name: t(`dashboard.analyticsPage.sales.${item.key}`),
          value: item.value,
        }))
        .sort((a, b) => a.value - b.value),
    [items, t]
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
