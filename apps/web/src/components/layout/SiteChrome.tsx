import type { ReactNode } from 'react'

import type { RoutePath } from '@/i18n/config'
import { getSiteSettings } from '@/lib/data'
import type { Locale } from '@/lib/types'
import { SiteFooter } from './SiteFooter'
import { SiteHeader } from './SiteHeader'

/**
 * Header, `<main>` and footer around a page. Every page renders its own chrome and says which
 * route it is (`null` for the 404), so the active nav item and the language switch are plain
 * server-rendered HTML — navigation is full-page, there is no client router to ask.
 */
export async function SiteChrome({
  locale,
  route,
  children,
}: {
  locale: Locale
  route: RoutePath | null
  children: ReactNode
}) {
  const settings = await getSiteSettings(locale)
  return (
    <>
      <SiteHeader locale={locale} settings={settings} route={route} />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <SiteFooter locale={locale} settings={settings} />
    </>
  )
}
