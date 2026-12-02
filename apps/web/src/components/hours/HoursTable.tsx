import { getDictionary } from '@/i18n/dictionaries'
import type { Locale, OpeningDay } from '@/lib/types'
import { dayRange, groupHours, WEEK_ORDER } from './hours'
import styles from './HoursTable.module.css'
import { HoursToday } from './HoursToday'

type Props = {
  hours: OpeningDay[]
  locale: Locale
  /** `full` = one row per day; `grouped` = consecutive equal days collapsed. */
  variant?: 'full' | 'grouped'
  tone?: 'ground' | 'paper'
  caption?: string
}

/**
 * Opening hours, fully server-rendered. Today's row is highlighted by the tiny `HoursToday` leaf
 * once the client knows the Athens date (static HTML cannot know it).
 */
export function HoursTable({ hours, locale, variant = 'full', tone = 'paper', caption }: Props) {
  const t = getDictionary(locale)
  const rows =
    variant === 'grouped'
      ? groupHours(hours).map((g) => ({
          key: g.days.join('-'),
          label: dayRange(g.days, g.days.length > 1 ? t.daysShort : t.days),
          days: g.days,
          closed: g.closed,
          open: g.open,
          close: g.close,
        }))
      : WEEK_ORDER.map((d) => {
          const h = hours.find((x) => x.day === d)
          return {
            key: String(d),
            label: t.days[d],
            days: [d],
            closed: !h || h.closed,
            open: h?.open,
            close: h?.close,
          }
        })

  return (
    <>
      <table className={[styles.table, styles[tone], styles[variant]].join(' ')}>
        {caption && <caption className="visually-hidden">{caption}</caption>}
        <tbody>
          {rows.map((r) => (
            <tr key={r.key} data-days={r.days.join(',')}>
              <th scope="row">
                <span>{r.label}</span>
                {variant === 'full' && (
                  <span className={styles.badge} data-today-badge hidden>
                    {t.contact.today}
                  </span>
                )}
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
      <HoursToday todayClass={styles.today} />
    </>
  )
}
