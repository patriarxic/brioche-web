'use client'

import { getDictionary } from '@/i18n/dictionaries'
import type { Locale, OpeningDay } from '@/lib/types'
import { athensClock, dayRange, groupHours, WEEK_ORDER } from './hours'
import styles from './HoursTable.module.css'
import { useNow } from './useNow'

type Props = {
  hours: OpeningDay[]
  locale: Locale
  /** `full` = one row per day; `grouped` = consecutive equal days collapsed. */
  variant?: 'full' | 'grouped'
  tone?: 'ground' | 'paper'
  caption?: string
}

/** Opening hours; today's row is highlighted once the client knows the Athens date. */
export function HoursTable({ hours, locale, variant = 'full', tone = 'paper', caption }: Props) {
  const t = getDictionary(locale)
  const now = useNow()
  const today = now ? athensClock(now).day : null

  const rows =
    variant === 'grouped'
      ? groupHours(hours).map((g) => ({
          key: g.days.join('-'),
          label: dayRange(g.days, g.days.length > 1 ? t.daysShort : t.days),
          isToday: today !== null && g.days.includes(today),
          closed: g.closed,
          open: g.open,
          close: g.close,
        }))
      : WEEK_ORDER.map((d) => {
          const h = hours.find((x) => x.day === d)
          return {
            key: String(d),
            label: t.days[d],
            isToday: today === d,
            closed: !h || h.closed,
            open: h?.open,
            close: h?.close,
          }
        })

  return (
    <table className={[styles.table, styles[tone], styles[variant]].join(' ')}>
      {caption && <caption className="visually-hidden">{caption}</caption>}
      <tbody>
        {rows.map((r) => (
          <tr key={r.key} className={r.isToday ? styles.today : undefined} aria-current={r.isToday ? 'date' : undefined}>
            <th scope="row">
              <span>{r.label}</span>
              {r.isToday && variant === 'full' && <span className={styles.badge}>{t.contact.today}</span>}
            </th>
            <td className="tabular">
              {r.closed ? (
                <span className={styles.closed}>{t.contact.closed}</span>
              ) : (
                <>
                  {r.open}
                  <span className={styles.dash}>–</span>
                  {r.close}
                </>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
