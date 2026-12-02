import { locale as rootLocale } from 'next/root-params'

import { SiteChrome } from '@/components/layout/SiteChrome'
import { RollingPin } from '@/components/brand/Logo'
import { ArrowRight } from '@/components/icons'
import styles from '@/components/layout/NotFound.module.css'
import { PatternField } from '@/components/pattern'
import { localePath, toLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'

export default async function NotFound() {
  const locale = toLocale(await rootLocale())
  const t = getDictionary(locale)
  return (
    <SiteChrome locale={locale} route={null}>
      <section className={styles.wrap} aria-labelledby="nf-title">
        <PatternField interactive className={styles.pattern} scale={56} width={150} height={38} />
        <div className={`container ${styles.inner}`}>
          <RollingPin className={styles.pin} />
          <p className={`eyebrow ${styles.eyebrow}`}>{t.notFound.eyebrow}</p>
          <h1 id="nf-title" className={`display ${styles.title}`}>
            {t.notFound.title}
          </h1>
          <p className={styles.text}>{t.notFound.text}</p>
          <div className={styles.actions}>
            <a href={localePath(locale, '/menu')} className="btn btn-gold">
              {t.notFound.menu}
              <ArrowRight />
            </a>
            <a href={localePath(locale)} className="btn btn-outline-light">
              {t.notFound.home}
            </a>
          </div>
        </div>
      </section>
    </SiteChrome>
  )
}
