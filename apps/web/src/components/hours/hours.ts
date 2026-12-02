import type { Dictionary } from '@/i18n/dictionaries'
import type { OpeningDay } from '@/lib/types'

export const TIME_ZONE = 'Europe/Athens'
/** Minutes before closing that count as "closing soon". */
export const CLOSING_SOON_MIN = 30
/** Display order: the week starts on Monday in Greece. */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0] as const

type Day = OpeningDay['day']

export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + (m || 0)
}

/** Closing time in minutes; "00:00" (or anything ≤ opening) means midnight. */
function closeMinutes(d: OpeningDay): number {
  const c = toMinutes(d.close!)
  return c <= toMinutes(d.open!) ? 24 * 60 : c
}

const partsFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: TIME_ZONE,
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})
const WEEKDAY: Record<string, Day> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }

/** Day of week and minutes since midnight in Athens for a given instant. */
export function athensClock(date: Date): { day: Day; minutes: number } {
  const parts = partsFormatter.formatToParts(date)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '0'
  return { day: WEEKDAY[get('weekday')] ?? 0, minutes: Number(get('hour')) * 60 + Number(get('minute')) }
}

export type OpenStatus =
  | { state: 'open'; closes: string }
  | { state: 'closing'; closes: string }
  | { state: 'closed'; next?: { inDays: number; day: Day; time: string } }

export function getOpenStatus(hours: OpeningDay[], date: Date): OpenStatus {
  const { day, minutes } = athensClock(date)
  const byDay = (d: number) => hours.find((h) => h.day === d)
  const today = byDay(day)

  if (today && !today.closed && today.open && today.close) {
    const o = toMinutes(today.open)
    const c = closeMinutes(today)
    if (minutes >= o && minutes < c) {
      return { state: c - minutes <= CLOSING_SOON_MIN ? 'closing' : 'open', closes: today.close }
    }
    if (minutes < o) return { state: 'closed', next: { inDays: 0, day, time: today.open } }
  }

  for (let i = 1; i <= 7; i++) {
    const d = ((day + i) % 7) as Day
    const h = byDay(d)
    if (h && !h.closed && h.open) return { state: 'closed', next: { inDays: i, day: d, time: h.open } }
  }
  return { state: 'closed' }
}

/** Human label for a status, e.g. "Ανοιχτά έως 21:00" / "Opens tomorrow at 06:00". */
export function describeStatus(status: OpenStatus, t: Dictionary): { short: string; long: string } {
  if (status.state === 'open') return { short: t.status.open, long: t.status.openUntil(status.closes) }
  if (status.state === 'closing') return { short: t.status.closingSoon(status.closes), long: t.status.closingSoon(status.closes) }
  const n = status.next
  if (!n) return { short: t.status.closed, long: t.status.closed }
  const long =
    n.inDays === 0
      ? t.status.opensToday(n.time)
      : n.inDays === 1
        ? t.status.opensTomorrow(n.time)
        : t.status.opensOn(t.days[n.day], n.time)
  return { short: t.status.closed, long }
}

export interface HoursGroup {
  days: Day[]
  closed: boolean
  open?: string
  close?: string
}

/** Collapses consecutive days with identical hours (Monday-first): Δευ–Παρ 06:00–21:00, … */
export function groupHours(hours: OpeningDay[]): HoursGroup[] {
  const groups: HoursGroup[] = []
  for (const d of WEEK_ORDER) {
    const h = hours.find((x) => x.day === d)
    if (!h) continue
    const last = groups[groups.length - 1]
    if (last && last.closed === h.closed && last.open === h.open && last.close === h.close) {
      last.days.push(d)
    } else {
      groups.push({ days: [d], closed: h.closed, open: h.open, close: h.close })
    }
  }
  return groups
}

export function dayRange(days: Day[], names: readonly string[]): string {
  if (days.length === 1) return names[days[0]]
  return `${names[days[0]]}–${names[days[days.length - 1]]}`
}
