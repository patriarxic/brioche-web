'use client'

import { useEffect } from 'react'

/** Keeps every language-switch link pointing at the other locale *with* the current #hash. */
export function LangHashSync() {
  useEffect(() => {
    const sync = () => {
      document.querySelectorAll<HTMLAnchorElement>('a[data-lang-switch]').forEach((a) => {
        a.dataset.base ??= a.getAttribute('href') ?? ''
        a.setAttribute('href', a.dataset.base + window.location.hash)
      })
    }
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  return null
}
