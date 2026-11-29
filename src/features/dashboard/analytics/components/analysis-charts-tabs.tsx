import { cn } from '@/lib/utils'
import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export type AnalysisChartTab = {
  label: string
  value: string
  content: React.ReactNode
}

type AnalysisChartsTabsProps = {
  tabs: AnalysisChartTab[]
  className?: string
}

/** Tabbed chart container, mirroring vben's `AnalysisChartsTabs`. */
export function AnalysisChartsTabs({
  tabs,
  className,
}: AnalysisChartsTabsProps) {
  return (
    <Card className={cn('w-full gap-3 px-4 pt-3 pb-5', className)}>
      <Tabs defaultValue={tabs[0]?.value}>
        <TabsList>
          {tabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {tabs.map((tab) => (
          <TabsContent key={tab.value} value={tab.value} className='pt-4'>
            {tab.content}
          </TabsContent>
        ))}
      </Tabs>
    </Card>
  )
}
