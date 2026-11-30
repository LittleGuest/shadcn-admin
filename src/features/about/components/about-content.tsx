import { format } from 'date-fns'
import { useTranslation } from 'react-i18next'
import { Card } from '@/components/ui/card'
import { ABOUT_METADATA } from '../metadata'

type DescriptionItem = {
  title: string
  content: React.ReactNode
}

type DescriptionGridProps = {
  items: DescriptionItem[]
  /** Row padding, matching vben's `p-5` page cards. */
  rowClassName?: string
  /** dd color, vben uses full foreground on the basic card, /80 elsewhere. */
  ddClassName?: string
}

function DescriptionGrid({
  items,
  rowClassName,
  ddClassName = 'text-foreground/80',
}: DescriptionGridProps) {
  return (
    <dl className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4'>
      {items.map((item) => (
        <div
          key={item.title}
          className={`border-t border-border px-4 sm:col-span-1 sm:px-0 ${
            rowClassName ?? 'py-3'
          }`}
        >
          <dt className='text-sm/6 font-medium text-foreground'>{item.title}</dt>
          <dd className={`mt-1 text-sm/6 sm:mt-2 ${ddClassName}`}>
            {item.content}
          </dd>
        </div>
      ))}
    </dl>
  )
}

function SectionCard({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <Card className='gap-0 p-5'>
      <h5 className='text-lg text-foreground'>{title}</h5>
      <div className='mt-4'>{children}</div>
    </Card>
  )
}

/**
 * About page content, mirroring vben's `views/_core/about` (`About` component):
 * project description followed by basic information, production dependencies
 * and development dependencies.
 */
export function AboutContent() {
  const { t } = useTranslation()

  const renderLink = (href: string) => (
    <a
      href={href}
      target='_blank'
      rel='noopener noreferrer'
      className='text-primary transition-colors hover:underline'
    >
      {t('about.view')}
    </a>
  )

  const basicItems: DescriptionItem[] = [
    { title: t('about.fields.version'), content: ABOUT_METADATA.version },
    { title: t('about.fields.license'), content: ABOUT_METADATA.license },
    {
      title: t('about.fields.buildTime'),
      content: format(
        new Date(ABOUT_METADATA.buildTime),
        'yyyy-MM-dd HH:mm:ss'
      ),
    },
    {
      title: t('about.fields.homepage'),
      content: renderLink(ABOUT_METADATA.repositoryUrl),
    },
    {
      title: t('about.fields.documentation'),
      content: renderLink(ABOUT_METADATA.documentationUrl),
    },
    {
      title: t('about.fields.preview'),
      content: renderLink(ABOUT_METADATA.previewUrl),
    },
    {
      title: t('about.fields.github'),
      content: renderLink(ABOUT_METADATA.repositoryUrl),
    },
    {
      title: t('about.fields.author'),
      content: (
        <div className='flex gap-2'>
          <a
            href={ABOUT_METADATA.authorUrl}
            target='_blank'
            rel='noopener noreferrer'
            className='text-primary transition-colors hover:underline'
          >
            {ABOUT_METADATA.authorName}
          </a>
          <a
            href={`mailto:${ABOUT_METADATA.authorEmail}`}
            className='text-primary transition-colors hover:underline'
          >
            {ABOUT_METADATA.authorEmail}
          </a>
        </div>
      ),
    },
  ]

  const dependencyItems: DescriptionItem[] = Object.entries(
    ABOUT_METADATA.dependencies
  ).map(([title, content]) => ({ title, content }))

  const devDependencyItems: DescriptionItem[] = Object.entries(
    ABOUT_METADATA.devDependencies
  ).map(([title, content]) => ({ title, content }))

  return (
    <div className='flex flex-col gap-5'>
      <SectionCard title={t('about.sections.basic')}>
        <DescriptionGrid items={basicItems} rowClassName='py-6' ddClassName='text-foreground' />
      </SectionCard>

      <SectionCard title={t('about.sections.dependencies')}>
        <DescriptionGrid items={dependencyItems} />
      </SectionCard>

      <SectionCard title={t('about.sections.devDependencies')}>
        <DescriptionGrid items={devDependencyItems} />
      </SectionCard>
    </div>
  )
}
