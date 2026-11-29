import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

type MessageType = 'error' | 'info' | 'success' | 'warning'

const messageTypes: MessageType[] = ['info', 'error', 'warning', 'success']

/**
 * Ant Design component demo content, mirroring vben's `views/demos/antd`:
 * buttons, message and notification sections.
 */
export function AntDesignDemoContent() {
  const { t } = useTranslation()

  const showMessage = (type: MessageType) => {
    // ant-design-vue 的 message.duration 单位是「秒」，error 使用 2.5 秒。
    toast[type](t(`demos.messages.${type}`), {
      duration: type === 'error' ? 2500 : undefined,
    })
  }

  const showNotification = (type: MessageType) => {
    toast[type](t('demos.notification'), { duration: 2500 })
  }

  return (
    <div className='flex flex-col gap-5'>
      <Card>
        <CardHeader>
          <CardTitle>{t('demos.sections.buttons')}</CardTitle>
        </CardHeader>
        <CardContent className='flex flex-wrap gap-2'>
          <Button variant='outline'>{t('demos.buttons.default')}</Button>
          <Button>{t('demos.buttons.primary')}</Button>
          <Button variant='secondary'>{t('demos.buttons.info')}</Button>
          <Button variant='destructive'>{t('demos.buttons.error')}</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('demos.sections.message')}</CardTitle>
        </CardHeader>
        <CardContent className='flex flex-wrap gap-2'>
          {messageTypes.map((type) => (
            <Button
              key={type}
              variant={type === 'error' ? 'destructive' : 'outline'}
              onClick={() => showMessage(type)}
            >
              {t(`demos.actions.${type}`)}
            </Button>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('demos.sections.notification')}</CardTitle>
        </CardHeader>
        <CardContent className='flex flex-wrap gap-2'>
          {messageTypes.map((type) => (
            <Button
              key={type}
              variant={type === 'error' ? 'destructive' : 'outline'}
              onClick={() => showNotification(type)}
            >
              {t(`demos.actions.${type}`)}
            </Button>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
