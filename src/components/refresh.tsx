import { useRouter } from '@tanstack/react-router'
import { RotateCw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useTabbarStore } from '@/stores/tabbar-store'
import { Button } from '@/components/ui/button'

export function RefreshButton() {
  const { t } = useTranslation()
  const { invalidate } = useRouter()
  const refresh = useTabbarStore((state) => state.refresh)

  const handleRefresh = () => {
    refresh()
    void invalidate()
  }

  return (
    <Button
      variant='ghost'
      size='icon'
      className='rounded-full'
      aria-label={t('common.actions.refresh')}
      onClick={handleRefresh}
    >
      <RotateCw className='size-[1.2rem]' />
    </Button>
  )
}
