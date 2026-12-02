'use client'

import { usePathname } from 'next/navigation'
import type { MouseEvent } from 'react'

import { localePath, stripLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import type { Locale } from '@/lib/types'
import styles from './SiteHeader.module.css'

/** Links to the same page in the other language, keeping the #hash (e.g. a menu category). */
export function LanguageSwitch({
  locale,
  variant = 'compact',
  className,
}: {
  locale: Locale
  variant?: 'compact' | 'wide'
  className?: string
}) {
  const t = getDictionary(locale)
  const other: Locale = locale === 'el' ? 'en' : 'el'
  const href = localePath(other, stripLocale(usePathname() || '/'))

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (window.location.hash) {
      e.preventDefault()
      window.location.assign(href + window.location.hash)
    }
  }

  return (
    <a
      href={href}
      hrefLang={other}
      lang={other}
      onClick={onClick}
      className={[styles.langSwitch, variant === 'wide' ? styles.langWide : '', className].join(' ')}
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
