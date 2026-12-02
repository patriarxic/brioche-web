import { Logo } from '@/components/brand/Logo'
import { OpenStatus } from '@/components/hours/OpenStatus'
import { ArrowUpRight, FacebookIcon, InstagramIcon } from '@/components/icons'
import { Pattern, PatternDefs } from '@/components/pattern'
import { localePath } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { telHref } from '@/i18n/format'
import type { Locale, SiteSettings } from '@/lib/types'
import styles from './SiteFooter.module.css'

/**
 * One calm closing section on forest green: a brand block (logo, the house line, live open status)
 * beside four tidy columns, a hairline, then copyright and legal links. The cut-out pattern rises
 * tone-on-tone from the bottom edge behind all of it, like the printed menus. No building here:
 * the home hero owns the shopfront.
 */
export function SiteFooter({ locale, settings }: { locale: Locale; settings: SiteSettings }) {
  const t = getDictionary(locale)
  const { address, social } = settings
  const year = new Date().getFullYear()
  const external = { target: '_blank', rel: 'noopener noreferrer' } as const

  return (
    <footer className={styles.footer}>
      {/* The motif outlines every <Pattern> on the site draws with; the footer is on every page. */}
      <PatternDefs />
      <Pattern
        className={styles.pattern}
        scale={56}
        width={150}
        height={72}
        align="center"
        seed="footer"
        fade="top"
        fadeFrom={0}
        fadeTo={100}
      />

      <div className={`container ${styles.inner}`}>
        <div className={styles.grid}>
          <div className={styles.brand}>
            <a href={localePath(locale)} aria-label={t.siteName} className={styles.logoLink}>
              <Logo className={styles.logo} />
            </a>
            <p className={styles.line}>{settings.heroTitle}</p>
            <OpenStatus hours={settings.hours} locale={locale} variant="line" className={styles.status} />
          </div>

          <section aria-labelledby="footer-visit" className={`${styles.col} ${styles.visit}`}>
            <h2 id="footer-visit" className={styles.title}>
              {t.footer.visit}
            </h2>
            <address className={styles.list}>
              <a href={address.mapsUrl} {...external} className={styles.link}>
                <span>
                  {address.street}
                  <br />
                  {address.postalCode} {address.city}
                </span>
              </a>
              <a href={telHref(settings.phoneE164)} className={`${styles.link} tabular`}>
                {settings.phone}
              </a>
              {settings.email && (
                <a href={`mailto:${settings.email}`} className={styles.link}>
                  {settings.email}
                </a>
              )}
            </address>
          </section>

          <nav aria-labelledby="footer-explore" className={`${styles.col} ${styles.explore}`}>
            <h2 id="footer-explore" className={styles.title}>
              {t.footer.explore}
            </h2>
            <ul role="list" className={styles.list}>
              <li>
                <a href={localePath(locale)} className={styles.link}>
                  {t.nav.home}
                </a>
              </li>
              <li>
                <a href={localePath(locale, '/menu')} className={styles.link}>
                  {t.nav.menu}
                </a>
              </li>
              <li>
                <a href={localePath(locale, '/contact')} className={styles.link}>
                  {t.nav.contact}
                </a>
              </li>
            </ul>
          </nav>

          {(social.instagram || social.facebook) && (
            <section aria-labelledby="footer-follow" className={`${styles.col} ${styles.follow}`}>
              <h2 id="footer-follow" className={styles.title}>
                {t.footer.follow}
              </h2>
              <ul role="list" className={styles.list}>
                {social.instagram && (
                  <li>
                    <a href={social.instagram} {...external} className={styles.link}>
                      <InstagramIcon width={18} height={18} className={styles.icon} />
                      <span>Instagram</span>
                    </a>
                  </li>
                )}
                {social.facebook && (
                  <li>
                    <a href={social.facebook} {...external} className={styles.link}>
                      <FacebookIcon width={18} height={18} className={styles.icon} />
                      <span>Facebook</span>
                    </a>
                  </li>
                )}
              </ul>
            </section>
          )}

          {settings.deliveryLinks.length > 0 && (
            <section aria-labelledby="footer-order" className={`${styles.col} ${styles.order}`}>
              <h2 id="footer-order" className={styles.title}>
                {t.nav.order}
              </h2>
              <ul role="list" className={`${styles.list} ${styles.orderList}`}>
                {settings.deliveryLinks.map((d) => (
                  <li key={d.url}>
                    <a href={d.url} {...external} className={styles.link}>
                      <span>{d.name}</span>
                      <ArrowUpRight width={14} height={14} className={styles.arrow} />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className={styles.bar}>
          <p>
            © {year} BRIOCHE · {t.footer.rights}
          </p>
          <nav aria-label={t.footer.legalNav}>
            <ul role="list" className={styles.legal}>
              <li>
                <a href={localePath(locale, '/privacy')} className={styles.link}>
                  {t.footer.privacy}
                </a>
              </li>
              <li>
                <a href={localePath(locale, '/terms')} className={styles.link}>
                  {t.footer.terms}
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  )
}
