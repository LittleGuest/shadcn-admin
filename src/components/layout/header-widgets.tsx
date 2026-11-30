import { Fragment } from 'react'
import {
  resolveWidgetPosition,
  useWidgetPreferenceStore,
} from '@/stores/widget-preference-store'
import { useHeaderUserSlot } from '@/context/header-user-slot-provider'
import { useWidgetPositionContext } from '@/hooks/use-widget-position'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { WidgetRenderer } from './widget-renderer'

/**
 * Renders the header widgets in the order stored by the widget preferences,
 * mirroring vben's `widget.order`. Only widgets with the `header` position are
 * shown here; `user-dropdown` widgets are rendered by `<ProfileDropdown />`.
 * A route subtree can replace the user dropdown through
 * `HeaderUserSlotProvider` (Clerk uses it for `<UserButton />`).
 *
 * vben lays the header out as `[breadcrumb][flex-1 menu slot][widgets]`, so the
 * widgets are right aligned and the spacer comes first.
 */
export function HeaderWidgets() {
  const order = useWidgetPreferenceStore((state) => state.order)
  const position = useWidgetPreferenceStore((state) => state.position)
  const positionContext = useWidgetPositionContext()
  // Route subtrees (Clerk) can inject their own user control above the layout.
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
