'use client'

import { useEffect, useRef } from 'react'

import { athensClock } from './hours'
import { useNow } from './useNow'

/**
 * Renders nothing visible. Marks the row of the server-rendered <table> just before it (the one
 * whose `data-days` contains today in Athens time) with `aria-current`, the highlight class and
 * its "today" badge. The only client code the opening-hours table needs.
 */
export function HoursToday({ todayClass }: { todayClass: string }) {
  const marker = useRef<HTMLSpanElement>(null)
  const now = useNow()
  const today = now ? athensClock(now).day : null

  useEffect(() => {
    const table = marker.current?.previousElementSibling
    if (!(table instanceof HTMLTableElement)) return
    for (const row of table.querySelectorAll<HTMLTableRowElement>('tr[data-days]')) {
      const isToday = today !== null && row.dataset.days!.split(',').includes(String(today))
      row.classList.toggle(todayClass, isToday)
      if (isToday) row.setAttribute('aria-current', 'date')
      else row.removeAttribute('aria-current')
      const badge = row.querySelector<HTMLElement>('[data-today-badge]')
      if (badge) badge.hidden = !isToday
    }
  }, [today, todayClass])

  return <span ref={marker} hidden />
}
