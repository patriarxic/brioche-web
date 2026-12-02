import type { MetadataRoute } from 'next'

import { DEFAULT_LOCALE, LOCALES, localePath, ROUTES, siteUrl } from '@/i18n/config'

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl()
  return ROUTES.flatMap((path) =>
    LOCALES.map((locale) => ({
      url: base + localePath(locale, path),
      changeFrequency: path === '/menu' ? ('weekly' as const) : ('monthly' as const),
      priority: path === '' ? 1 : path === '/menu' ? 0.9 : path === '/privacy' || path === '/terms' ? 0.2 : 0.6,
      alternates: {
        languages: {
          ...Object.fromEntries(LOCALES.map((l) => [l, base + localePath(l, path)])),
          'x-default': base + localePath(DEFAULT_LOCALE, path),
        },
      },
    })),
  )
}
