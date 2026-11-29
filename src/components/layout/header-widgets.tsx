import { Fragment } from 'react'
import {
  resolveWidgetPosition,
  useWidgetPreferenceStore,
} from '@/stores/widget-preference-store'
import { useHeaderUserSlot } from '@/context/header-user-slot-provider'
import { useWidgetPositionContext } from '@/hooks/use-widget-position'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { WidgetRenderer } from './widget-renderer'

type HeaderWidgetsProps = {
  /** Extra classes for the global search widget. */
  searchClassName?: string
}

/**
 * Renders the header widgets in the order stored by the widget preferences,
 * mirroring vben's `widget.order`. Only widgets with the `header` position are
 * shown here; `user-dropdown` widgets are rendered by `<ProfileDropdown />`.
 * A route subtree can replace the user dropdown through
 * `HeaderUserSlotProvider` (Clerk uses it for `<UserButton />`).
 */
export function HeaderWidgets({
  searchClassName = 'me-auto',
}: HeaderWidgetsProps) {
  const order = useWidgetPreferenceStore((state) => state.order)
  const position = useWidgetPreferenceStore((state) => state.position)
  const positionContext = useWidgetPositionContext()
  // Route subtrees (Clerk) can inject their own user control above the layout.
  const contextUserSlot = useHeaderUserSlot()

  const visible = order.filter(
    (key) =>
      resolveWidgetPosition(key, position[key], positionContext) === 'header'
  )
  const searchInHeader =
    resolveWidgetPosition(
      'globalSearch',
      position.globalSearch,
      positionContext
    ) === 'header'

  return (
    <>
      {!searchInHeader && searchClassName.includes('me-auto') && (
        <div className='me-auto' />
      )}
      {visible.map((key) => (
        <Fragment key={key}>
          <WidgetRenderer widgetKey={key} searchClassName={searchClassName} />
        </Fragment>
      ))}
      {contextUserSlot ?? <ProfileDropdown />}
    </>
  )
}
