'use client'

import { getDictionary } from '@/i18n/dictionaries'
import type { Locale, OpeningDay } from '@/lib/types'
import { describeStatus, getOpenStatus } from './hours'
import styles from './OpenStatus.module.css'
import { useNow } from './useNow'

type Props = {
  hours: OpeningDay[]
  locale: Locale
  /** `pill` = compact header badge; `line` = dot + full sentence; `block` = large, for hero cards. */
  variant?: 'pill' | 'line' | 'block'
  /** Colour scheme of the surface it sits on. */
  tone?: 'ground' | 'paper'
  className?: string
}

/** Live open / closing soon / closed status, computed in Europe/Athens time on the client. */
export function OpenStatus({ hours, locale, variant = 'line', tone = 'ground', className }: Props) {
  const now = useNow()
  const t = getDictionary(locale)
  const status = now ? getOpenStatus(hours, now) : null
  const text = status ? describeStatus(status, t) : null
  const state = status?.state ?? 'unknown'

  const label =
    variant === 'pill'
      ? (status?.state === 'closing' ? t.status.closingShort : text?.short) ?? t.status.checking
      : text?.long ?? t.status.checking

  return (
    <p
      className={[styles.status, styles[variant], styles[tone], className].filter(Boolean).join(' ')}
      data-state={state}
      title={variant === 'pill' && text ? text.long : undefined}
    >
      <span className={styles.dot} aria-hidden />
      <span className={styles.text}>{label}</span>
    </p>
  )
}
