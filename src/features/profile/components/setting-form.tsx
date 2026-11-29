import { cn } from '@/lib/utils'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'

type FormRowProps = {
  label: string
  htmlFor?: string
  children: React.ReactNode
  className?: string
}

/**
 * Horizontal form row used by the profile panels, mirroring vben's
 * `layout: 'horizontal'` form: a fixed label column on the left and the
 * control on the right.
 */
export function FormRow({ label, htmlFor, children, className }: FormRowProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-2 sm:flex-row sm:items-start',
        className
      )}
    >
      <Label
        htmlFor={htmlFor}
        className='w-full shrink-0 pt-2 text-sm font-normal text-muted-foreground sm:w-[130px] sm:justify-end sm:text-end'
      >
        {label}
      </Label>
      <div className='flex-1'>{children}</div>
    </div>
  )
}

type SettingSwitchItem = {
  fieldName: string
  label: string
  description: string
  value: boolean
}

type SettingSwitchListProps = {
  items: SettingSwitchItem[]
  onChange: (fieldName: string, value: boolean) => void
}

/**
 * Bordered switch list shared by the security and notification panels,
 * mirroring vben's `ProfileSecuritySetting` / `ProfileNotificationSetting`.
 */
export function SettingSwitchList({ items, onChange }: SettingSwitchListProps) {
  return (
    <form className='space-y-8'>
      <div className='space-y-4'>
        {items.map((item) => (
          <div
            key={item.fieldName}
            className='flex flex-row items-center justify-between rounded-lg border p-4'
          >
            <div className='space-y-0.5'>
              <Label className='text-base'>{item.label}</Label>
              <p className='text-sm text-muted-foreground'>
                {item.description}
              </p>
            </div>
            <Switch
              checked={item.value}
              onCheckedChange={(value) => onChange(item.fieldName, value)}
              aria-label={item.label}
            />
          </div>
        ))}
      </div>
    </form>
  )
}
