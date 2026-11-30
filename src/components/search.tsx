import { SearchIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { useSearch } from '@/context/search-provider'

// vben labels the shortcut `Ctrl` on Windows and `⌘` everywhere else.
const isWindows =
  typeof navigator !== 'undefined' && /windows/i.test(navigator.userAgent)

/**
 * Header trigger of the global search palette. vben renders it as a compact
 * pill (`bg-accent`, rounded-2xl) with the label and the shortcut badge only
 * from `md` up; on smaller screens it collapses to the icon.
 */
export function Search({ className = '' }: { className?: string }) {
  const { setOpen } = useSearch()
  const { t } = useTranslation()

  return (
    <button
      type='button'
      aria-label={t('common.globalSearch.title')}
      aria-keyshortcuts='Meta+K Control+K'
      onClick={() => setOpen(true)}
      className={cn(
        'group flex h-8 shrink-0 cursor-pointer items-center gap-3 rounded-2xl px-2 py-0.5 outline-hidden md:bg-accent',
        className
      )}
    >
      <SearchIcon
        aria-hidden='true'
        className='size-4 shrink-0 text-muted-foreground group-hover:text-foreground'
      />
      <span className='hidden text-xs text-muted-foreground duration-300 group-hover:text-foreground md:block'>
        {t('common.globalSearch.title')}
      </span>
      <span className='relative hidden rounded-sm rounded-r-xl bg-background px-1.5 py-1 text-xs leading-none text-muted-foreground group-hover:text-foreground group-hover:opacity-100 md:block'>
        {isWindows ? 'Ctrl' : '⌘'} <kbd>K</kbd>
      </span>
    </button>
  )
}
