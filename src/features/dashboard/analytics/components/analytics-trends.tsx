import { useMemo } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

// Mirrors vben's `analytics-trends` data (trimmed to the 18 plotted hours).
const VISITS = [
  111, 2000, 6000, 16_000, 33_333, 55_555, 64_000, 33_333, 18_000, 36_000,
  70_000, 42_444, 23_222, 13_000, 8000, 4000, 1200, 333,
]
const TRENDS = [
  33, 66, 88, 333, 3333, 6200, 20_000, 3000, 1200, 13_000, 22_000, 11_000,
  2221, 1201, 390, 198, 60, 30,
]

/** Traffic trends line chart, mirroring vben's `AnalyticsTrends`. */
export function AnalyticsTrends() {
  const data = useMemo(
    () =>
      VISITS.map((visit, index) => ({
        name: `${index + 6}:00`,
        trend: TRENDS[index],
        visit,
      })),
    []
  )

  return (
    <ResponsiveContainer width='100%' height={300}>
      <AreaChart data={data}>
        <CartesianGrid strokeDasharray='3 3' vertical={false} />
        <XAxis
          dataKey='name'
          stroke='#888888'
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          domain={[0, 80_000]}
          stroke='#888888'
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip />
        <Area
          type='monotone'
          dataKey='visit'
          stroke='#5ab1ef'
          fill='#5ab1ef'
          fillOpacity={0.2}
        />
        <Area
          type='monotone'
          dataKey='trend'
          stroke='#019680'
          fill='#019680'
          fillOpacity={0.2}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
