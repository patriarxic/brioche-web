import Link from 'next/link'

import { Logo } from '@/components/brand/Logo'
import { OpenStatus } from '@/components/hours/OpenStatus'
import { ArrowUpRight, FacebookIcon, InstagramIcon } from '@/components/icons'
import { Pattern, PatternDefs } from '@/components/pattern'
import { localePath } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { telHref } from '@/i18n/format'
import type { Locale, SiteSettings } from '@/lib/types'
import styles from './SiteFooter.module.css'

export function SiteFooter({ locale, settings }: { locale: Locale; settings: SiteSettings }) {
  const t = getDictionary(locale)
  const { address, social } = settings
  const year = new Date().getFullYear()

  return (
    <footer className={styles.footer}>
      {/* The motif outlines every <Pattern> on the site draws with; the footer is on every page. */}
      <PatternDefs />
      <Pattern className={styles.pattern} scale={70} width={150} height={44} align="center" />

      <div className={`container ${styles.grid}`}>
        <div className={styles.brand}>
          <Link href={localePath(locale)} aria-label="Brioche" className={styles.logoLink}>
            <Logo className={styles.logo} />
          </Link>
        </div>

        <section aria-labelledby="footer-visit" className={styles.col}>
          <h2 id="footer-visit" className={styles.colTitle}>
            {t.footer.visit}
          </h2>
          <address className={styles.address}>
            <a href={address.mapsUrl} target="_blank" rel="noopener noreferrer">
              {address.street}
              <br />
              {address.postalCode} {address.city}
            </a>
            <a href={telHref(settings.phoneE164)} className="tabular">
              {settings.phone}
            </a>
            {settings.email && <a href={`mailto:${settings.email}`}>{settings.email}</a>}
          </address>
          <OpenStatus hours={settings.hours} locale={locale} variant="line" className={styles.status} />
        </section>

        <nav aria-labelledby="footer-explore" className={styles.col}>
          <h2 id="footer-explore" className={styles.colTitle}>
            {t.footer.explore}
          </h2>
          <ul role="list" className={styles.list}>
            <li>
              <Link href={localePath(locale)}>{t.nav.home}</Link>
            </li>
            <li>
              <Link href={localePath(locale, '/menu')}>{t.nav.menu}</Link>
            </li>
            <li>
              <Link href={localePath(locale, '/contact')}>{t.nav.contact}</Link>
            </li>
          </ul>
        </nav>

        <section aria-labelledby="footer-follow" className={styles.col}>
          <h2 id="footer-follow" className={styles.colTitle}>
            {t.footer.follow}
          </h2>
          <ul role="list" className={styles.social}>
            {social.instagram && (
              <li>
                <a href={social.instagram} target="_blank" rel="noopener noreferrer">
                  <InstagramIcon width={22} height={22} />
                  <span>Instagram</span>
                </a>
              </li>
            )}
            {social.facebook && (
              <li>
                <a href={social.facebook} target="_blank" rel="noopener noreferrer">
                  <FacebookIcon width={22} height={22} />
                  <span>Facebook</span>
                </a>
              </li>
            )}
          </ul>
          {settings.deliveryLinks.length > 0 && (
            <>
              <h2 className={`${styles.colTitle} ${styles.orderTitle}`}>{t.nav.order}</h2>
              <ul role="list" className={styles.delivery}>
                {settings.deliveryLinks.map((d) => (
                  <li key={d.url}>
                    <a href={d.url} target="_blank" rel="noopener noreferrer">
                      {d.name}
                      <ArrowUpRight width={14} height={14} />
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>

      <div className={styles.scene} aria-hidden>
        <div className={`building ${styles.building}`} />
      </div>

      <div className={styles.legal}>
        <div className={`container ${styles.legalInner}`}>
          <p>
            © {year} BRIOCHE · {t.footer.rights}
          </p>
          <nav aria-label={t.footer.legalNav} className={styles.legalNav}>
            <Link href={localePath(locale, '/privacy')}>{t.footer.privacy}</Link>
            <Link href={localePath(locale, '/terms')}>{t.footer.terms}</Link>
          </nav>
        </div>
      </div>
    </footer>
  )
}
