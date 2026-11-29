import { useEffect, useState } from 'react'
import { Maximize, Minimize } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

export function FullScreen() {
  const { t } = useTranslation()
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    const handleChange = () =>
      setIsFullscreen(Boolean(document.fullscreenElement))

    handleChange()
    document.addEventListener('fullscreenchange', handleChange)

    return () => document.removeEventListener('fullscreenchange', handleChange)
  }, [])

  const toggle = () => {
    if (document.fullscreenElement) {
      const exit = document.exitFullscreen?.()
      exit?.catch(() => {})
    } else {
      const request = document.documentElement.requestFullscreen?.()
      request?.catch(() => {})
    }
  }

  return (
    <Button
      variant='ghost'
      size='icon'
      className='rounded-full'
      aria-label={
        isFullscreen
          ? t('common.fullscreen.exit')
          : t('common.fullscreen.enter')
      }
      onClick={toggle}
    >
      {isFullscreen ? (
        <Minimize className='size-[1.2rem]' />
      ) : (
        <Maximize className='size-[1.2rem]' />
      )}
    </Button>
  )
}
