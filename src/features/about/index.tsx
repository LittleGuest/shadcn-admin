import { useTranslation } from 'react-i18next'
import { Page } from '@/components/layout/page'
import { AboutContent } from './components/about-content'
import { ABOUT_METADATA } from './metadata'

/**
 * About page, mirroring vben's `views/_core/about`: the project title and the
 * repository blurb live in the page header (`Page` title + description slots),
 * followed by the basic information and dependency lists.
 */
export function About() {
  const { t } = useTranslation()

  return (
    <Page
      title={t('about.title')}
      description={
        <p className='mt-3 text-sm/6 text-foreground'>
          <a
            href={ABOUT_METADATA.repositoryUrl}
            target='_blank'
            rel='noopener noreferrer'
            className='text-primary transition-colors hover:underline'
          >
            {ABOUT_METADATA.name}
          </a>{' '}
          {t('about.description')}
        </p>
      }
      className='flex flex-col gap-5'
    >
      <AboutContent />
    </Page>
  )
}
