'use client'

import { useSyncExternalStore } from 'react'

/**
 * Current time, refreshed every 30 s, or `null` during SSR / hydration so static HTML never shows
 * a stale open/closed state. Returns a minute-resolution timestamp to keep renders stable.
 */
let listeners = new Set<() => void>()
let timer: ReturnType<typeof setInterval> | undefined

function subscribe(cb: () => void) {
  listeners.add(cb)
  if (!timer) timer = setInterval(() => listeners.forEach((l) => l()), 30_000)
  const onVisible = () => document.visibilityState === 'visible' && cb()
  document.addEventListener('visibilitychange', onVisible)
  return () => {
    listeners.delete(cb)
    document.removeEventListener('visibilitychange', onVisible)
    if (listeners.size === 0 && timer) {
      clearInterval(timer)
      timer = undefined
      listeners = new Set()
    }
  }
}

const getSnapshot = () => Math.floor(Date.now() / 60_000) * 60_000
const getServerSnapshot = () => null

export function useNow(): Date | null {
  const t = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  return t === null ? null : new Date(t)
}
