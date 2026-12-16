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

export function VisitsSourceChart({
  items,
}: {
  items?: Array<{ key: string; value: number }>
}) {
  const { t } = useTranslation()

  const data = useMemo(
    () =>
      items && items.length > 0
        ? items.map((item) => ({
            name: t(`dashboard.workspace.visitsSource.${item.key}`),
            value: item.value,
          }))
        : [
            {
              name: t('dashboard.workspace.visitsSource.searchEngine'),
              value: 1048,
            },
            { name: t('dashboard.workspace.visitsSource.direct'), value: 735 },
            { name: t('dashboard.workspace.visitsSource.email'), value: 580 },
            {
              name: t('dashboard.workspace.visitsSource.affiliate'),
              value: 484,
            },
          ],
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
