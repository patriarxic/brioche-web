import type { Locale } from '@/lib/types'
import { INTL_LOCALE } from './config'

const priceFormatters = new Map<Locale, Intl.NumberFormat>()

/** `1.7` → `1,70 €` (el) / `€1.70` (en). */
export function formatPrice(value: number, locale: Locale): string {
  let f = priceFormatters.get(locale)
  if (!f) {
    f = new Intl.NumberFormat(INTL_LOCALE[locale], {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
    priceFormatters.set(locale, f)
  }
  return f.format(value)
}

/** Lower-case, accent-free form for search (`Τσουρέκι` → `τσουρεκι`). */
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/ς/g, 'σ')
    .trim()
}

/** `tel:` link for an E.164 number. */
export function telHref(e164: string): string {
  return `tel:${e164.replace(/[^+\d]/g, '')}`
}

/**
 * `lang` for a piece of CMS text when it is in a different language than the page, so that
 * CSS `text-transform: uppercase` drops Greek accents correctly (ΧΥΜΟΣ, not ΧΥΜΌΣ).
 */
export function langFor(text: string, pageLocale: string): 'el' | undefined {
  return pageLocale !== 'el' && /[Ͱ-Ͽἀ-῿]/.test(text) ? 'el' : undefined
}
