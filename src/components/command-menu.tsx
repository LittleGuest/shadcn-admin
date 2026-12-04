import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import {
  ArrowDown,
  ArrowUp,
  Circle,
  CornerDownLeft,
  SearchIcon,
  SearchX,
  X,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  buildSearchEntries,
  createFuzzyRegExp,
  type SearchEntry,
} from '@/lib/nav-search'
import { cn } from '@/lib/utils'
import { useSearch } from '@/context/search-provider'
import { useNavGroups } from '@/hooks/use-nav-groups'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'

/** vben stores the recent search list per host in `localStorage`. */
const SEARCH_HISTORY_STORAGE_PREFIX = '__search-history-'

/** How many recent entries the empty-keyword list shows. */
const MAX_HISTORY = 10

type HistoryEntry = {
  url: string
  titleKey: string
}

function getSearchHistoryStorageKey() {
  return `${SEARCH_HISTORY_STORAGE_PREFIX}${window.location.hostname}__`
}

/** Read the stored search history, ignoring corrupted payloads. */
function readSearchHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(getSearchHistoryStorageKey())
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []

    return parsed.filter(
      (item): item is HistoryEntry =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as HistoryEntry).url === 'string' &&
        typeof (item as HistoryEntry).titleKey === 'string'
    )
  } catch {
    return []
  }
}

function writeSearchHistory(history: HistoryEntry[]) {
  try {
    localStorage.setItem(getSearchHistoryStorageKey(), JSON.stringify(history))
  } catch {
    // Storage may be unavailable (private mode); history is best effort.
  }
}

/** Remove duplicates by url, keeping the first occurrence. */
function uniqueByUrl(entries: SearchEntry[]) {
  const seen = new Set<string>()
  return entries.filter((entry) => {
    const url = String(entry.url)
    if (seen.has(url)) return false
    seen.add(url)
    return true
  })
}

/**
 * Global search palette, mirroring vben's `GlobalSearch` / `SearchPanel`:
 * fuzzy menu search, per-host search history, `↑` / `↓` / `Enter` navigation
 * and a per-row remove action.
 */
export function CommandMenu() {
  const navigate = useNavigate()
  const { open, setOpen } = useSearch()
  const { t } = useTranslation()

  const groups = useNavGroups()
  const entries = useMemo(() => buildSearchEntries(groups), [groups])
  const entryByUrl = useMemo(
    () => new Map(entries.map((entry) => [String(entry.url), entry])),
    [entries]
  )

  const [keyword, setKeyword] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [history, setHistory] = useState<HistoryEntry[]>(readSearchHistory)
  // Entries dismissed while searching (vben splices its local result list).
  const [dismissed, setDismissed] = useState<string[]>([])
  const [wasOpen, setWasOpen] = useState(open)

  const listRef = useRef<HTMLDivElement>(null)
  // Hovering must not fight the keyboard selection, matching vben's
  // `isNavigating` flag that is reset on the next mouse move.
  const keyboardNavigating = useRef(false)

  // Every open starts from a clean palette with the stored history loaded,
  // mirroring vben's `onOpenChange` reset.
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      setKeyword('')
      setActiveIndex(0)
      setDismissed([])
      setHistory(readSearchHistory())
    }
  }

  useEffect(() => {
    if (!open) return

    const reset = () => {
      keyboardNavigating.current = false
    }
    window.addEventListener('mousemove', reset)
    return () => window.removeEventListener('mousemove', reset)
  }, [open])

  const results = useMemo(() => {
    const searchKey = keyword.trim()
    const visible = (entry: SearchEntry) =>
      !dismissed.includes(String(entry.url))

    if (!searchKey) {
      return history
        .map((item) => entryByUrl.get(item.url))
        .filter((entry): entry is SearchEntry => Boolean(entry))
        .filter(visible)
        .slice(0, MAX_HISTORY)
    }

    const reg = createFuzzyRegExp(searchKey)
    return uniqueByUrl(
      entries.filter(
        (entry) => visible(entry) && reg.test(t(entry.titleKey).toLowerCase())
      )
    )
  }, [dismissed, entries, entryByUrl, history, keyword, t])

  // Keep the selected row in view when the keyboard moves the selection.
  useEffect(() => {
    if (!open) return
    const element = listRef.current?.querySelector<HTMLElement>(
      `[data-search-item="${activeIndex}"]`
    )
    element?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex, open])

  const selectEntry = useCallback(
    (entry: SearchEntry) => {
      const url = String(entry.url)
      const nextHistory = [
        ...history.filter((item) => item.url !== url),
        { url, titleKey: entry.titleKey },
      ]
      setHistory(nextHistory)
      writeSearchHistory(nextHistory)
      setOpen(false)

      if (/^https?:\/\//.test(url) || entry.newWindow) {
        window.open(url, '_blank')
        return
      }
      navigate({ to: entry.url })
    },
    [history, navigate, setOpen]
  )

  const removeItem = useCallback(
    (entry: SearchEntry) => {
      const url = String(entry.url)
      if (keyword.trim()) {
        setDismissed((current) => [...current, url])
      } else {
        const nextHistory = history.filter((item) => item.url !== url)
        setHistory(nextHistory)
        writeSearchHistory(nextHistory)
      }
      setActiveIndex((index) => Math.max(index - 1, 0))
    },
    [history, keyword]
  )

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault()
        if (results.length === 0) return
        keyboardNavigating.current = true
        setActiveIndex((index) => (index + 1) % results.length)
        return
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault()
        if (results.length === 0) return
        keyboardNavigating.current = true
        setActiveIndex((index) => (index - 1 + results.length) % results.length)
        return
      }
      if (event.key === 'Enter') {
        event.preventDefault()
        const entry = results[activeIndex]
        if (entry) selectEntry(entry)
      }
    },
    [activeIndex, results, selectEntry]
  )

  const searching = Boolean(keyword.trim())
  const showNoResults = searching && results.length === 0
  const showNoHistory = !searching && results.length === 0

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        // vben's modal sits 10vh below the top edge, without a border.
        closeClassName='top-3'
        className='top-[10vh] max-h-[80%] w-full translate-y-0 gap-0 overflow-hidden rounded-lg border-0 p-0 shadow-2xl sm:max-w-[37.5rem]'
      >
        <DialogTitle className='sr-only'>
          {t('common.globalSearch.title')}
        </DialogTitle>
        {/* vben's modal header: `px-5 py-2` with a bottom border. */}
        <div className='flex items-center border-b px-5 py-2'>
          <SearchIcon
            className='me-2 size-4 shrink-0 text-muted-foreground'
            aria-hidden='true'
          />
          <input
            autoFocus
            value={keyword}
            onChange={(event) => {
              setKeyword(event.target.value)
              setActiveIndex(0)
              setDismissed([])
            }}
            onKeyDown={handleKeyDown}
            placeholder={t('common.globalSearch.placeholder')}
            aria-label={t('common.globalSearch.placeholder')}
            className='w-[80%] rounded-md bg-transparent p-2 ps-0 text-sm font-normal outline-hidden placeholder:text-muted-foreground'
          />
        </div>

        <div ref={listRef} className='max-h-[28.125rem] overflow-y-auto p-3'>
          {showNoResults && (
            <div className='text-center text-muted-foreground'>
              <SearchX className='mx-auto mt-4 size-12' aria-hidden='true' />
              <p className='mt-6 mb-10 text-xs'>
                {t('common.globalSearch.noResults')}{' '}
                <span className='text-sm font-medium text-foreground'>
                  &quot;{keyword.trim()}&quot;
                </span>
              </p>
            </div>
          )}
          {showNoHistory && (
            <div className='text-center text-muted-foreground'>
              <p className='my-10 text-xs'>
                {t('common.globalSearch.noRecent')}
              </p>
            </div>
          )}

          {results.length > 0 && (
            <ul role='listbox' aria-label={t('common.globalSearch.title')}>
              {!searching && history.length > 0 && (
                <li className='mb-2 text-xs text-muted-foreground'>
                  {t('common.globalSearch.recent')}
                </li>
              )}
              {results.map((entry, index) => {
                const active = index === activeIndex
                const Icon = entry.icon ?? Circle
                const title = t(entry.titleKey)

                return (
                  <li
                    key={entry.id}
                    role='option'
                    aria-selected={active}
                    data-index={index}
                    data-search-item={index}
                    className={cn(
                      'group mb-3 flex w-full cursor-pointer items-center rounded-lg bg-accent p-4 text-sm',
                      active && 'bg-primary text-primary-foreground'
                    )}
                    onClick={() => selectEntry(entry)}
                    // Follow the pointer only when it really moves: a layout
                    // shift under a resting cursor must not steal the keyboard
                    // selection.
                    onMouseMove={() => {
                      if (keyboardNavigating.current) return
                      if (activeIndex === index) return
                      setActiveIndex(index)
                    }}
                  >
                    <Icon className='me-2 size-5 shrink-0' aria-hidden='true' />
                    <span className='flex-1 truncate'>{title}</span>
                    {/* vben reveals the remove action only on hover. */}
                    <button
                      type='button'
                      aria-label={t('common.globalSearch.remove', { title })}
                      className='flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full p-1 opacity-0 transition-transform group-hover:opacity-100 hover:scale-110 hover:text-primary-foreground focus-visible:opacity-100'
                      onClick={(event) => {
                        event.stopPropagation()
                        removeItem(entry)
                      }}
                    >
                      <X className='size-4' aria-hidden='true' />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {/* vben's modal footer lists the keyboard shortcuts. */}
        <div className='flex w-full items-center justify-start p-2 text-xs text-muted-foreground'>
          <div className='me-2 flex items-center'>
            <CornerDownLeft className='me-1 size-3' aria-hidden='true' />
            {t('common.globalSearch.select')}
          </div>
          <div className='me-2 flex items-center'>
            <ArrowUp className='me-1 size-3' aria-hidden='true' />
            <ArrowDown className='me-1 size-3' aria-hidden='true' />
            {t('common.globalSearch.navigate')}
          </div>
          <div className='flex items-center'>
            <kbd className='me-1 rounded-sm border px-1 font-mono text-[10px] leading-4'>
              Esc
            </kbd>
            {t('common.globalSearch.close')}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
