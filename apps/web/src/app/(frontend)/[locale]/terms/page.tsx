import type { Metadata } from 'next'

import { SiteChrome } from '@/components/layout/SiteChrome'
import { LegalPage } from '@/components/legal/LegalPage'
import { getLegalDoc } from '@/content/legal'
import { LOCALES, toLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { pageMetadata } from '@/i18n/metadata'

type Props = { params: Promise<{ locale: string }> }

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).locale)
  const t = getDictionary(locale)
  return pageMetadata({
    locale,
    path: '/terms',
    title: t.meta.termsTitle,
    description: t.meta.termsDescription,
  })
}

export default async function TermsPage({ params }: Props) {
  const locale = toLocale((await params).locale)
  return (
    <SiteChrome locale={locale} route="/terms">
      <LegalPage doc={getLegalDoc('terms', locale)} locale={locale} />
    </SiteChrome>
  )
}
