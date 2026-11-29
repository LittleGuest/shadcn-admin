import { useTranslation } from 'react-i18next'
import { Page } from '@/components/layout/page'
import { AntDesignDemoContent } from './components/demo-content'

/**
 * Component demo page, mirroring vben's `views/demos/antd`: the title and the
 * description sit in the page header (vben renders them through `Page`), while
 * the cards below show the button, message and notification usage.
 */
export function AntDesignDemo() {
  const { t } = useTranslation()

  return (
    <Page title={t('demos.title')} description={t('demos.description')}>
      <AntDesignDemoContent />
    </Page>
  )
}
