import { useCopyrightStore } from '@/stores/copyright-store'
import { cn } from '@/lib/utils'

type CopyrightProps = {
  className?: string
}

/**
 * Footer copyright block, mirroring vben's `Copyright` component:
 * ICP link · `Copyright © {date}` · company link.
 */
export function Copyright({ className }: CopyrightProps) {
  const enabled = useCopyrightStore((state) => state.enabled)
  const companyName = useCopyrightStore((state) => state.companyName)
  const companySiteLink = useCopyrightStore((state) => state.companySiteLink)
  const date = useCopyrightStore((state) => state.date)
  const icp = useCopyrightStore((state) => state.icp)
  const icpLink = useCopyrightStore((state) => state.icpLink)

  if (!enabled) return null

  return (
    <div
      data-testid='copyright'
      className={cn('flex items-center justify-center', className)}
    >
      {icp && (
        <a
          href={icpLink || 'https://beian.miit.gov.cn/'}
          target='_blank'
          rel='noopener noreferrer'
          className='mx-1 transition-colors hover:text-primary'
        >
          {icp}
        </a>
      )}
      <span>Copyright © {date}</span>
      {companyName && (
        <a
          href={companySiteLink || undefined}
          target='_blank'
          rel='noopener noreferrer'
          className='mx-1 transition-colors hover:text-primary'
        >
          {companyName}
        </a>
      )}
    </div>
  )
}
