import { localePath, type RoutePath } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import type { Locale } from '@/lib/types'
import styles from './SiteHeader.module.css'

/**
 * Plain link to the same page in the other language. The path is known on the server; a tiny
 * client leaf (`LangHashSync`) appends the current #hash (e.g. a menu category) to the href.
 */
export function LanguageSwitch({
  locale,
  route,
  variant = 'compact',
  className,
}: {
  locale: Locale
  route: RoutePath | null
  variant?: 'compact' | 'wide'
  className?: string
}) {
  const t = getDictionary(locale)
  const other: Locale = locale === 'el' ? 'en' : 'el'
  const href = localePath(other, route ?? '')

  return (
    <a
      href={href}
      hrefLang={other}
      lang={other}
      data-lang-switch=""
      className={[styles.langSwitch, variant === 'wide' ? styles.langWide : '', className].filter(Boolean).join(' ')}
    >
      {variant === 'wide' ? (
        <>
          <span className={styles.langCode} aria-hidden>
            {t.lang.short}
          </span>
          {t.lang.switchTo}
        </>
      ) : (
        <>
          <span aria-hidden>{t.lang.short}</span>
          <span className="visually-hidden">{t.lang.switchTo}</span>
        </>
      )}
    </a>
  )
}
