import { Logo } from '@/components/brand/Logo'
import { OpenStatus } from '@/components/hours/OpenStatus'
import { localePath, type RoutePath } from '@/i18n/config'
import type { Locale, SiteSettings } from '@/lib/types'
import { HeaderNav } from './HeaderNav'
import { LangHashSync } from './LangHashSync'
import styles from './SiteHeader.module.css'

export function SiteHeader({
  locale,
  settings,
  route,
}: {
  locale: Locale
  settings: SiteSettings
  route: RoutePath | null
}) {
  return (
    <header className={styles.header}>
      <div className={`container ${styles.bar}`}>
        <a href={localePath(locale)} className={styles.brand} aria-label="Brioche — Homemade · Coffee & more">
          <Logo className={styles.logo} />
        </a>
        <OpenStatus hours={settings.hours} locale={locale} variant="pill" className={styles.status} />
        <HeaderNav locale={locale} route={route} deliveryLinks={settings.deliveryLinks} />
        <LangHashSync />
      </div>
    </header>
  )
}
