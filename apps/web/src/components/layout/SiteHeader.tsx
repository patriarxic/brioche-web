import Link from 'next/link'

import { Logo } from '@/components/brand/Logo'
import { OpenStatus } from '@/components/hours/OpenStatus'
import { localePath } from '@/i18n/config'
import type { Locale, SiteSettings } from '@/lib/types'
import { HeaderNav } from './HeaderNav'
import styles from './SiteHeader.module.css'

export function SiteHeader({ locale, settings }: { locale: Locale; settings: SiteSettings }) {
  return (
    <header className={styles.header}>
      <div className={`container ${styles.bar}`}>
        <Link href={localePath(locale)} className={styles.brand} aria-label="Brioche — Homemade · Coffee & more">
          <Logo className={styles.logo} />
        </Link>
        <OpenStatus hours={settings.hours} locale={locale} variant="pill" className={styles.status} />
        <HeaderNav locale={locale} deliveryLinks={settings.deliveryLinks} />
      </div>
    </header>
  )
}
