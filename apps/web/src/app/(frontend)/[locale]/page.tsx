import type { Metadata } from 'next'

import hero from '@/components/home/Hero.module.css'
import styles from '@/components/home/Home.module.css'
import { HeroStage } from '@/components/home/HeroStage'
import { Shopfront } from '@/components/home/Shopfront'
import { HoursTable } from '@/components/hours/HoursTable'
import { OpenStatus } from '@/components/hours/OpenStatus'
import {
  ArrowRight,
  ArrowUpRight,
  FacebookIcon,
  InstagramIcon,
  PhoneIcon,
  PinIcon,
  SECTION_ICONS,
} from '@/components/icons'
import { SiteChrome } from '@/components/layout/SiteChrome'
import { groupBySection, sectionAnchor } from '@/components/menu/model'
import { Pattern, PatternField } from '@/components/pattern'
import { BakeryJsonLd } from '@/components/seo/JsonLd'
import { localePath, toLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { formatPrice, langFor, telHref } from '@/i18n/format'
import { pageMetadata } from '@/i18n/metadata'
import { getMenu, getSiteSettings } from '@/lib/data'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).locale)
  const settings = await getSiteSettings(locale)
  return pageMetadata({
    locale,
    path: '',
    absoluteTitle: getDictionary(locale).meta.homeTitle,
    description: settings.heroText,
  })
}

/** "Butter. Cream. Happiness." → stacked lines, like the printed collateral. */
function stackLines(title: string): string[] {
  const parts = title
    .split(/(?<=[.!·])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
  return parts.length > 1 ? parts : [title]
}

export default async function HomePage({ params }: Props) {
  const locale = toLocale((await params).locale)
  const t = getDictionary(locale)
  const [settings, menu] = await Promise.all([getSiteSettings(locale), getMenu(locale)])
  const sections = groupBySection(menu)
  const featured = menu.flatMap((c) => c.items.filter((i) => i.featured).map((i) => ({ item: i, category: c }))).slice(0, 6)
  const menuHref = localePath(locale, '/menu')
  const { address, social } = settings

  return (
    <SiteChrome locale={locale} route="">
      <BakeryJsonLd locale={locale} settings={settings} />

      {/* ---------- Hero ---------- */}
      <section className={hero.hero} aria-labelledby="hero-title">
        <PatternField
          interactive
          scale={64}
          width={160}
          height={64}
          align="center"
          fade="bottom"
          fadeFrom={0}
          fadeTo={60}
          opacity={0.7}
          className={hero.heroPattern}
        />
        <div className={`container ${hero.inner}`}>
          <p className={`eyebrow ${hero.eyebrow}`}>{settings.tagline}</p>
          <h1 id="hero-title" className={`display ${hero.title}`}>
            {settings.heroTitle}
          </h1>
          <p className={hero.lead}>{settings.heroText}</p>
          <div className={hero.actions}>
            <a href={menuHref} className="btn btn-gold">
              {t.home.seeMenu}
              <ArrowRight />
            </a>
            <a href="#order" className="btn btn-outline-light">
              {t.home.orderOnline}
            </a>
          </div>
          <OpenStatus hours={settings.hours} locale={locale} variant="line" className={hero.status} />
        </div>
        <HeroStage hours={settings.hours}>
          <Shopfront locale={locale} />
        </HeroStage>
      </section>

      {/* ---------- About ---------- */}
      <section className={`on-paper ${styles.about}`} aria-labelledby="about-title">
        <PatternField interactive tone="shade-on-cream" className={styles.aboutPattern} scale={56} width={150} height={46} />
        <div className={`container ${styles.aboutGrid}`}>
          <h2 id="about-title" className={`display ${styles.aboutTitle}`}>
            {stackLines(settings.aboutTitle).map((line) => (
              <span key={line}>{line}</span>
            ))}
          </h2>
          <div className={styles.aboutBody}>
            <p className={`eyebrow ${styles.inkEyebrow}`}>{t.home.aboutEyebrow}</p>
            {settings.aboutParagraphs.map((p, i) => (
              <p key={i} className={i === 0 ? styles.aboutLead : undefined}>
                {p}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- A taste of the menu ---------- */}
      <section className={`on-paper ${styles.taste}`} aria-labelledby="taste-title">
        <div className="container">
          <header className={styles.sectionHead}>
            <p className={`eyebrow ${styles.inkEyebrow}`}>{t.home.menuEyebrow}</p>
            <h2 id="taste-title" className="heading">
              {t.home.menuTitle}
            </h2>
            <p className={styles.sectionLead}>{t.home.menuLead}</p>
          </header>

          <ul role="list" className={styles.sectionCards}>
            {sections.map((g) => {
              const Icon = SECTION_ICONS[g.section]
              const label = t.sections[g.section].label
              return (
                <li key={g.section} className={styles.sectionCard}>
                  <div className={styles.cardBlob} aria-hidden>
                    <Pattern variant="cluster" />
                  </div>
                  <Icon className={styles.cardIcon} />
                  <h3 className={styles.cardTitle}>
                    <a href={`${menuHref}#${sectionAnchor(g.section)}`} className={styles.cardTitleLink}>
                      {label}
                    </a>
                  </h3>
                  <p className={styles.cardCount}>{t.menu.itemCount(g.itemCount)}</p>
                  <ul role="list" className={styles.cardCats}>
                    {g.categories.map((c) => (
                      <li key={c.slug}>
                        <a href={`${menuHref}#${c.slug}`}>{c.title}</a>
                      </li>
                    ))}
                  </ul>
                  <span className={styles.cardMore} aria-hidden>
                    <ArrowRight />
                  </span>
                </li>
              )
            })}
          </ul>

          {featured.length > 0 && (
            <div className={styles.featured}>
              <h3 className={`eyebrow ${styles.inkEyebrow}`}>{t.home.favourites}</h3>
              <ul role="list" className={styles.featuredList}>
                {featured.map(({ item, category }) => (
                  <li key={item.id}>
                    <a href={`${menuHref}#${category.slug}`}>
                      <span lang={langFor(item.name, locale)}>{item.name}</span>
                      <span className="tabular">{formatPrice(item.price, locale)}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className={styles.tasteCta}>
            <a href={menuHref} className="btn btn-green">
              {t.home.fullMenu}
              <ArrowRight />
            </a>
          </div>
        </div>
      </section>

      {/* ---------- Visit ---------- */}
      <section className={styles.visit} aria-labelledby="visit-title">
        <Pattern tone="forest-on-deep" className={styles.visitPattern} width={150} height={80} />
        <div className={`container ${styles.visitGrid}`}>
          <div className={styles.visitText}>
            <p className={`eyebrow ${styles.goldEyebrow}`}>{t.home.visitEyebrow}</p>
            <h2 id="visit-title" className={`display ${styles.visitTitle}`}>
              {address.street}
            </h2>
            <p className={styles.visitCity}>
              {address.postalCode} {address.city}
            </p>
            <a href={telHref(settings.phoneE164)} className={`tabular ${styles.visitPhone}`}>
              {settings.phone}
            </a>
            <div className={styles.visitActions}>
              <a href={address.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-gold">
                <PinIcon />
                {t.contact.directions}
              </a>
              <a href={telHref(settings.phoneE164)} className="btn btn-outline-light">
                <PhoneIcon />
                {t.contact.call}
              </a>
            </div>
          </div>

          <div className={`on-paper ${styles.hoursCard}`}>
            <h3 className={styles.hoursTitle}>{t.home.hoursTitle}</h3>
            <OpenStatus hours={settings.hours} locale={locale} variant="block" tone="paper" className={styles.hoursStatus} />
            <HoursTable hours={settings.hours} locale={locale} variant="grouped" caption={t.home.hoursTitle} />
            {settings.hoursNote && <p className={styles.hoursNote}>{settings.hoursNote}</p>}
          </div>
        </div>
      </section>

      {/* ---------- Order online + social ---------- */}
      <section id="order" className={styles.order} aria-labelledby="order-title">
        <div className={`container ${styles.orderGrid}`}>
          <div>
            <p className={`eyebrow ${styles.inkEyebrow}`}>{t.home.orderEyebrow}</p>
            <h2 id="order-title" className="heading">
              {t.home.orderTitle}
            </h2>
            <p className={styles.orderLead}>{t.home.orderLead}</p>
          </div>
          <ul role="list" className={styles.deliveryGrid}>
            {settings.deliveryLinks.map((d) => (
              <li key={d.url}>
                <a href={d.url} target="_blank" rel="noopener noreferrer" className={styles.deliveryLink}>
                  <span>{d.name}</span>
                  <ArrowUpRight />
                </a>
              </li>
            ))}
          </ul>
          {(social.instagram || social.facebook) && (
            <div className={styles.follow}>
              <div>
                <h3 className={styles.followTitle}>{t.home.followTitle}</h3>
                <p>{t.home.followLead}</p>
              </div>
              <ul role="list" className={styles.socialList}>
                {social.instagram && (
                  <li>
                    <a href={social.instagram} target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                      <InstagramIcon />
                      <span>@{social.instagram.replace(/\/$/, '').split('/').pop()}</span>
                    </a>
                  </li>
                )}
                {social.facebook && (
                  <li>
                    <a href={social.facebook} target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                      <FacebookIcon />
                      <span>Facebook</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>
      </section>
    </SiteChrome>
  )
}
