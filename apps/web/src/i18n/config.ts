import { DEFAULT_LOCALE, LOCALES, type Locale } from '@/lib/types'

export { DEFAULT_LOCALE, LOCALES, type Locale }

/** BCP 47 tags used for Intl formatting and Open Graph. */
export const INTL_LOCALE: Record<Locale, string> = { el: 'el-GR', en: 'en-GB' }
export const OG_LOCALE: Record<Locale, string> = { el: 'el_GR', en: 'en_US' }

export function isLocale(value: string | undefined): value is Locale {
  return !!value && (LOCALES as readonly string[]).includes(value)
}

export function toLocale(value: string | undefined): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE
}

/**
 * Params for `generateStaticParams`. Normally both locales are prerendered at build time.
 * The Docker image is built without a database (BRIOCHE_SKIP_PRERENDER=1), so there the list is
 * empty and each page is rendered on its first request and cached from then on.
 */
export function staticLocaleParams(): { locale: Locale }[] {
  if (process.env.BRIOCHE_SKIP_PRERENDER === '1') return []
  return LOCALES.map((locale) => ({ locale }))
}

/** The site's routes, as locale-independent paths ('' = home). */
export type RoutePath = '' | '/menu' | '/contact' | '/privacy' | '/terms'
export const ROUTES: RoutePath[] = ['', '/menu', '/contact', '/privacy', '/terms']

/**
 * Public URL path for a route in a locale. Greek (default) has no prefix:
 * `localePath('el', '/menu')` → `/menu`, `localePath('en', '/menu')` → `/en/menu`.
 */
export function localePath(locale: Locale, path: string = ''): string {
  const clean = path === '/' ? '' : path
  if (locale === DEFAULT_LOCALE) return clean || '/'
  return `/${locale}${clean}`
}

/** Strips any locale prefix from a pathname: `/en/menu` → `/menu`, `/` → ``. */
export function stripLocale(pathname: string): string {
  const parts = pathname.split('/')
  if (isLocale(parts[1])) parts.splice(1, 1)
  const rest = parts.join('/')
  return rest === '/' ? '' : rest.replace(/\/$/, '')
}

/** The only host search engines may index. Any other host (staging, temporary) is served noindex. */
export const PRODUCTION_HOST = 'briochexanthi.com'

/**
 * Whether this build may be indexed: true only when the site URL is the production host (or its
 * www alias). Keep in sync with `isIndexable` in `next.config.ts`, which repeats the rule.
 */
export function isIndexable(): boolean {
  try {
    const host = new URL(siteUrl()).hostname.toLowerCase()
    return host === PRODUCTION_HOST || host === `www.${PRODUCTION_HOST}`
  } catch {
    return false
  }
}

/** Canonical origin. Tolerates a missing scheme or trailing slash in `NEXT_PUBLIC_SITE_URL`. */
export function siteUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || '').trim() || `https://${PRODUCTION_HOST}`
  return (/^https?:\/\//i.test(raw) ? raw : `https://${raw}`).replace(/\/+$/, '')
}
