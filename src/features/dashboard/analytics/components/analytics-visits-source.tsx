import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'

const COLORS = ['#5ab1ef', '#b6a2de', '#67e0e3', '#2ec7c9']

export function AnalyticsVisitsSource({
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
            { key: 'searchEngine', value: 1048 },
            { key: 'direct', value: 735 },
            { key: 'email', value: 580 },
            { key: 'affiliate', value: 484 },
          ]
      ).map((item) => ({
        name: t(`dashboard.analyticsPage.source.${item.key}`),
        value: item.value,
      })),
    [items, t]
  )

  return (
    <ResponsiveContainer width='100%' height={300}>
      <PieChart>
        <Pie
          data={data}
          dataKey='value'
          nameKey='name'
          innerRadius='40%'
          outerRadius='65%'
          cornerRadius={10}
          strokeWidth={2}
        >
          {data.map((entry, index) => (
            <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend verticalAlign='bottom' height={36} />
      </PieChart>
    </ResponsiveContainer>
  )
}
