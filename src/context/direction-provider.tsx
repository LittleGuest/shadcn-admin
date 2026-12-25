import { createContext, useContext, useEffect, useState } from 'react'
import { DirectionProvider as BaseDirectionProvider } from '@base-ui/react/direction-provider'
import i18n, { localeDirection } from '@/locales/i18n'

export type Direction = 'ltr' | 'rtl'

const DEFAULT_DIRECTION: Direction = 'ltr'

type DirectionContextType = {
  defaultDir: Direction
  dir: Direction
}

const DirectionContext = createContext<DirectionContextType | null>(null)

function resolveDirection(): Direction {
  return localeDirection(i18n.resolvedLanguage ?? i18n.language ?? '')
}

export function DirectionProvider({ children }: { children: React.ReactNode }) {
  const [dir, setDir] = useState<Direction>(() => resolveDirection())

  useEffect(() => {
    const sync = () => {
      const next = resolveDirection()
      setDir(next)
      document.documentElement.dir = next
    }
    sync()
    i18n.on('languageChanged', sync)
    return () => {
      i18n.off('languageChanged', sync)
    }
  }, [])

  return (
    <DirectionContext value={{ defaultDir: DEFAULT_DIRECTION, dir }}>
      <BaseDirectionProvider direction={dir}>{children}</BaseDirectionProvider>
    </DirectionContext>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useDirection() {
  const context = useContext(DirectionContext)
  if (!context) {
    throw new Error('useDirection must be used within a DirectionProvider')
  }
  return context
}