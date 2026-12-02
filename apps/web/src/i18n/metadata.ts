import type { Metadata } from 'next'
import type { Locale } from '@/lib/types'
import { DEFAULT_LOCALE, LOCALES, localePath, OG_LOCALE, type RoutePath } from './config'

/** Canonical + hreflang alternates for a route (relative URLs resolve against `metadataBase`). */
export function alternatesFor(locale: Locale, path: RoutePath): Metadata['alternates'] {
  const languages: Record<string, string> = {}
  for (const l of LOCALES) languages[l] = localePath(l, path)
  languages['x-default'] = localePath(DEFAULT_LOCALE, path)
  return { canonical: localePath(locale, path), languages }
}

export function pageMetadata(opts: {
  locale: Locale
  path: RoutePath
  title?: string
  /** Used as-is (no "· Brioche" suffix), for the home page. */
  absoluteTitle?: string
  description: string
}): Metadata {
  const { locale, path, title, absoluteTitle, description } = opts
  const ogTitle = absoluteTitle ?? `${title} · Brioche`
  return {
    title: absoluteTitle ? { absolute: absoluteTitle } : title,
    description,
    alternates: alternatesFor(locale, path),
    openGraph: {
      type: 'website',
      siteName: 'Brioche',
      title: ogTitle,
      description,
      url: localePath(locale, path),
      locale: OG_LOCALE[locale],
      alternateLocale: LOCALES.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Brioche — Homemade · Coffee & more' }],
    },
    twitter: { card: 'summary_large_image', title: ogTitle, description, images: ['/og.png'] },
  }
}
