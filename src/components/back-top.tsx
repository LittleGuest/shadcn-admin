import { useEffect, useState } from 'react'
import { ArrowUpToLine } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

/** Scroll distance that reveals the button, matching vben's default. */
const VISIBILITY_HEIGHT = 200

/**
 * Floating "back to top" button, mirroring vben's `VbenBackTop`.
 * Appears once the page has been scrolled past `VISIBILITY_HEIGHT`.
 */
export function BackTop() {
  const { t } = useTranslation()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop =
        document.documentElement.scrollTop || document.body.scrollTop
      setVisible(scrollTop >= VISIBILITY_HEIGHT)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  if (!visible) return null

  return (
    <Button
      type='button'
      variant='ghost'
      size='icon'
      aria-label={t('common.backTop')}
      className='fixed end-6 bottom-5 z-30 size-10 rounded-full bg-background shadow-lg hover:bg-accent dark:bg-accent dark:hover:bg-accent/80'
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
    >
      <ArrowUpToLine className='size-4' />
    </Button>
  )
}
