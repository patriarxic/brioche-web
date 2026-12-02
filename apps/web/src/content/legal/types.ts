export interface LegalDoc {
  title: string
  intro?: string
  sections: { heading: string; body: Array<string | { list: string[] }> }[]
}

/** ISO date (YYYY-MM-DD) of the last revision of the legal texts; shown on both pages. */
export const LEGAL_UPDATED = '2026-12-02'
