import { useTranslation } from 'react-i18next'
import { Page } from '@/components/layout/page'
import { AntDesignDemoContent } from './components/demo-content'

export function AntDesignDemo() {
  const { t } = useTranslation()

  return (
    <Page title={t('demos.title')} description={t('demos.description')}>
      <AntDesignDemoContent />
    </Page>
  )
}
