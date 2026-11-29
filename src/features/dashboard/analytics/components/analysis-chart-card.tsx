import { cn } from '@/lib/utils'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

type AnalysisChartCardProps = React.HTMLAttributes<HTMLDivElement> & {
  title: string
}

/** Chart card wrapper, mirroring vben's `AnalysisChartCard`. */
export function AnalysisChartCard({
  title,
  children,
  className,
  ...props
}: AnalysisChartCardProps) {
  return (
    <Card className={cn('w-full', className)} {...props}>
      <CardHeader>
        <CardTitle className='text-xl'>{title}</CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}
