import { Fragment } from 'react'
import {
  resolveWidgetPosition,
  useWidgetPreferenceStore,
} from '@/stores/widget-preference-store'
import { useHeaderUserSlot } from '@/context/header-user-slot-provider'
import { useWidgetPositionContext } from '@/hooks/use-widget-position'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { WidgetRenderer } from './widget-renderer'

export function HeaderWidgets() {
  const order = useWidgetPreferenceStore((state) => state.order)
  const position = useWidgetPreferenceStore((state) => state.position)
  const positionContext = useWidgetPositionContext()
  const contextUserSlot = useHeaderUserSlot()

  const visible = order.filter(
    (key) =>
      resolveWidgetPosition(key, position[key], positionContext) === 'header'
  )

  return (
    <>
      <div className='me-auto' />
      {visible.map((key) => (
        <Fragment key={key}>
          <WidgetRenderer widgetKey={key} />
        </Fragment>
      ))}
      {contextUserSlot ?? <ProfileDropdown />}
    </>
  )
}
