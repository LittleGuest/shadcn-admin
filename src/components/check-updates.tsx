import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getVersionTag } from '@/lib/check-updates'
import { ConfirmDialog } from '@/components/confirm-dialog'

type CheckUpdatesProps = {
  checkUpdatesInterval?: number
  checkUpdateUrl?: string
}

export function CheckUpdates({
  checkUpdatesInterval = 1,
  checkUpdateUrl = import.meta.env.BASE_URL || '/',
}: CheckUpdatesProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const lastVersionTagRef = useRef('')
  const currentVersionTagRef = useRef('')
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const checkingRef = useRef(false)

  useEffect(() => {
    const stop = () => {
      if (timerRef.current !== null) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }

    const checkForUpdates = async () => {
      const versionTag = await getVersionTag(checkUpdateUrl)
      if (!versionTag) return

      if (!lastVersionTagRef.current) {
        lastVersionTagRef.current = versionTag
        return
      }

      if (lastVersionTagRef.current !== versionTag) {
        stop()
        currentVersionTagRef.current = versionTag
        setOpen(true)
      }
    }

    const start = () => {
      if (checkUpdatesInterval <= 0) return
      stop()
      timerRef.current = setInterval(
        checkForUpdates,
        checkUpdatesInterval * 60 * 1000
      )
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stop()
        return
      }

      if (!checkingRef.current) {
        checkingRef.current = true
        void checkForUpdates().finally(() => {
          checkingRef.current = false
          start()
        })
      }
    }

    start()
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      stop()
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [checkUpdateUrl, checkUpdatesInterval])

  const handleRefresh = () => {
    lastVersionTagRef.current = currentVersionTagRef.current
    window.location.reload()
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={setOpen}
      closeOnEscape={false}
      title={t('common.checkUpdates.title')}
      desc={t('common.checkUpdates.description')}
      confirmText={t('common.checkUpdates.refresh')}
      handleConfirm={handleRefresh}
    />
  )
}
