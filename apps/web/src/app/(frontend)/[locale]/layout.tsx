import '@brioche/brand/tokens.css'
import '../styles.css'

import type { Metadata, Viewport } from 'next'
import { Commissioner, Zen_Maru_Gothic } from 'next/font/google'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { isLocale, LOCALES, siteUrl, toLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getSiteSettings } from '@/lib/data'

const commissioner = Commissioner({
  subsets: ['latin', 'greek'],
  axes: ['slnt'],
  display: 'swap',
  variable: '--font-commissioner',
})

/*
 * Display face, as on the printed buffet menu. A Japanese family that also ships latin + greek
 * subsets; `subsets` only decides what is preloaded — the Japanese slices are never requested by
 * the browser because nothing on the site falls in their unicode-ranges.
 */
const zenMaru = Zen_Maru_Gothic({
  weight: '700',
  subsets: ['latin', 'greek'],
  display: 'swap',
  variable: '--font-zen-maru',
})

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = toLocale((await params).locale)
  const settings = await getSiteSettings(locale)
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: getDictionary(locale).meta.homeTitle, template: '%s · Brioche' },
    description: settings.heroText,
    applicationName: 'Brioche',
    icons: {
      icon: [
        { url: '/favicon.ico', sizes: '32x32' },
        { url: '/icon.svg', type: 'image/svg+xml' },
      ],
      apple: '/apple-icon.png',
    },
    manifest: '/manifest.webmanifest',
    formatDetection: { telephone: false },
  }
}

export const viewport: Viewport = {
  themeColor: '#294535',
  colorScheme: 'light',
}

export default async function RootLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  // Unknown first segments (e.g. /something.txt, which the proxy does not rewrite) are not pages.
  if (!isLocale((await params).locale)) notFound()
  const locale = toLocale((await params).locale)
  const t = getDictionary(locale)
  const settings = await getSiteSettings(locale)

  return (
    <html lang={locale} data-scroll-behavior="smooth" className={`${commissioner.variable} ${zenMaru.variable}`}>
      <body>
        <a className="skip-link" href="#main">
          {t.skipToContent}
        </a>
        <SiteHeader locale={locale} settings={settings} />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter locale={locale} settings={settings} />
      </body>
    </html>
  )
}
