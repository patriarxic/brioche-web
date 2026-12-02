import { PatternField } from '@/components/pattern'
import { LEGAL_UPDATED, type LegalDoc } from '@/content/legal'
import { INTL_LOCALE } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import type { Locale } from '@/lib/types'
import styles from './LegalPage.module.css'

/** Renders any `LegalDoc`: green header, cream prose, in-page contents. */
export function LegalPage({ doc, locale }: { doc: LegalDoc; locale: Locale }) {
  const t = getDictionary(locale)
  const updated = new Intl.DateTimeFormat(INTL_LOCALE[locale], { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(`${LEGAL_UPDATED}T00:00:00Z`),
  )
  const sectionId = (i: number) => `section-${i + 1}`
  const showToc = doc.sections.length > 2

  return (
    <>
      <header className={styles.hero}>
        <PatternField interactive className={styles.heroPattern} scale={48} width={72} height={38} />
        <div className={`container ${styles.heroInner}`}>
          <h1 className={`heading ${styles.title}`}>{doc.title}</h1>
          <p className={styles.updated}>
            {t.legal.lastUpdated}: <time dateTime={LEGAL_UPDATED}>{updated}</time>
          </p>
        </div>
      </header>

      <div className={`on-paper ${styles.body}`}>
        <div className={`container ${styles.layout}`}>
          {showToc && (
            <nav className={styles.toc} aria-labelledby="legal-toc">
              <h2 id="legal-toc" className={styles.tocTitle}>
                {t.legal.contents}
              </h2>
              <ol>
                {doc.sections.map((s, i) => (
                  <li key={i}>
                    <a href={`#${sectionId(i)}`}>{s.heading}</a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <article className={styles.prose}>
            {doc.intro && <p className={styles.intro}>{doc.intro}</p>}
            {doc.sections.map((s, i) => (
              <section key={i} aria-labelledby={sectionId(i)}>
                <h2 id={sectionId(i)}>{s.heading}</h2>
                {s.body.map((block, j) =>
                  typeof block === 'string' ? (
                    <p key={j}>{block}</p>
                  ) : (
                    <ul key={j}>
                      {block.list.map((item, k) => (
                        <li key={k}>{item}</li>
                      ))}
                    </ul>
                  ),
                )}
              </section>
            ))}
          </article>
        </div>
      </div>
    </>
  )
}
