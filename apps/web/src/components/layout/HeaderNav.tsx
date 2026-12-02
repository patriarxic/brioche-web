import { ArrowUpRight } from '@/components/icons'
import { localePath, type RoutePath } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import type { DeliveryLink, Locale } from '@/lib/types'
import { LanguageSwitch } from './LanguageSwitch'
import { MobileMenu } from './MobileMenu'
import styles from './SiteHeader.module.css'

type Props = { locale: Locale; route: RoutePath | null; deliveryLinks: DeliveryLink[] }

/** Desktop nav + mobile panel, all server-rendered; `route` decides the active item. */
export function HeaderNav({ locale, route, deliveryLinks }: Props) {
  const t = getDictionary(locale)

  const links = [
    { href: localePath(locale, '/menu'), label: t.nav.menu, active: route === '/menu' },
    { href: localePath(locale, '/contact'), label: t.nav.contact, active: route === '/contact' },
  ]

  return (
    <>
      <nav className={styles.desktopNav} aria-label={t.nav.label}>
        <ul role="list" className={styles.links}>
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className={styles.link} aria-current={l.active ? 'page' : undefined}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <LanguageSwitch locale={locale} route={route} className={styles.lang} />
        <a href={`${localePath(locale)}#order`} className={`btn btn-gold ${styles.cta}`}>
          {t.nav.order}
        </a>
      </nav>

      <MobileMenu openLabel={t.nav.open} closeLabel={t.nav.close}>
        <nav aria-label={t.nav.label} className="container">
          <ul role="list" className={styles.panelLinks}>
            <li>
              <a href={localePath(locale)} aria-current={route === '' ? 'page' : undefined}>
                {t.nav.home}
              </a>
            </li>
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} aria-current={l.active ? 'page' : undefined}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          {deliveryLinks.length > 0 && (
            <div className={styles.panelOrder}>
              <p className="eyebrow">{t.nav.order}</p>
              <ul role="list" className={styles.panelDelivery}>
                {deliveryLinks.map((d) => (
                  <li key={d.url}>
                    <a href={d.url} target="_blank" rel="noopener noreferrer">
                      {d.name}
                      <ArrowUpRight width={18} height={18} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <LanguageSwitch locale={locale} route={route} variant="wide" className={styles.panelLang} />
        </nav>
      </MobileMenu>
    </>
  )
}
