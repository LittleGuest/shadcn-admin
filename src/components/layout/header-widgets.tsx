import { Fragment } from 'react'
import {
  resolveWidgetPosition,
  useWidgetPreferenceStore,
} from '@/stores/widget-preference-store'
import { useHeaderUserSlot } from '@/context/header-user-slot-provider'
import { useIsMobile } from '@/hooks/use-mobile'
import { useWidgetPositionContext } from '@/hooks/use-widget-position'
import { cn } from '@/lib/utils'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { WidgetRenderer } from './widget-renderer'

export function HeaderWidgets() {
  const order = useWidgetPreferenceStore((state) => state.order)
  const position = useWidgetPreferenceStore((state) => state.position)
  const positionContext = useWidgetPositionContext()
  const contextUserSlot = useHeaderUserSlot()
  const isMobile = useIsMobile()

  const visible = order.filter(
    (key) =>
      resolveWidgetPosition(key, position[key], positionContext) === 'header'
  )
  const userDropdown = contextUserSlot ?? <ProfileDropdown />

  return (
    <>
      <div className='me-auto' />
      {visible.length > 0 && (
        <div
          data-layout-region='header-actions'
          className={cn(
            'flex h-full min-w-0 items-center gap-2',
            // 移动端控件区可在横轴滚动，用户下拉固定在其右侧，避免被挤出视口
            isMobile
              ? 'overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>*]:shrink-0'
              : 'shrink-0'
          )}
        >
          {visible.map((key) => (
            <Fragment key={key}>
              <WidgetRenderer widgetKey={key} />
            </Fragment>
          ))}
        </div>
      )}
      {isMobile ? <div className='shrink-0'>{userDropdown}</div> : userDropdown}
    </>
  )
}