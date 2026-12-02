import type { Locale } from '@/lib/types'
import { doc as privacyEl } from './privacy.el'
import { doc as privacyEn } from './privacy.en'
import { doc as termsEl } from './terms.el'
import { doc as termsEn } from './terms.en'
import type { LegalDoc } from './types'

export { LEGAL_UPDATED } from './types'
export type { LegalDoc } from './types'

export type LegalKind = 'privacy' | 'terms'

const DOCS: Record<LegalKind, Record<Locale, LegalDoc>> = {
  privacy: { el: privacyEl, en: privacyEn },
  terms: { el: termsEl, en: termsEn },
}

export function getLegalDoc(kind: LegalKind, locale: Locale): LegalDoc {
  return DOCS[kind][locale]
}
