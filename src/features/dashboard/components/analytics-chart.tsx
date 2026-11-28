import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'

const weekdayKeys = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const

// Generated once at module load so the chart values stay stable across renders.
const weeklyClicks = weekdayKeys.map(
  () => Math.floor(Math.random() * 900) + 100
)
const weeklyUniques = weekdayKeys.map(
  () => Math.floor(Math.random() * 700) + 80
)

export function AnalyticsChart() {
  const { t } = useTranslation()
  const data = useMemo(
    () =>
      weekdayKeys.map((day, index) => ({
        name: t(`dashboard.weekdays.${day}`),
        clicks: weeklyClicks[index],
        uniques: weeklyUniques[index],
      })),
    [t]
  )

  return (
    <ResponsiveContainer width='100%' height={300}>
      <AreaChart data={data}>
        <XAxis
          dataKey='name'
          stroke='#888888'
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke='#888888'
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <Area
          type='monotone'
          dataKey='clicks'
          stroke='currentColor'
          className='text-primary'
          fill='currentColor'
          fillOpacity={0.15}
        />
        <Area
          type='monotone'
          dataKey='uniques'
          stroke='currentColor'
          className='text-muted-foreground'
          fill='currentColor'
          fillOpacity={0.1}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
