import type { Metadata } from 'next'

import styles from '@/components/contact/Contact.module.css'
import { HoursTable } from '@/components/hours/HoursTable'
import { OpenStatus } from '@/components/hours/OpenStatus'
import { ArrowUpRight, FacebookIcon, InstagramIcon, MailIcon, PhoneIcon, PinIcon } from '@/components/icons'
import { SiteChrome } from '@/components/layout/SiteChrome'
import { PatternField } from '@/components/pattern'
import { BakeryJsonLd } from '@/components/seo/JsonLd'
import { LOCALES, toLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { telHref } from '@/i18n/format'
import { pageMetadata } from '@/i18n/metadata'
import { getSiteSettings } from '@/lib/data'

type Props = { params: Promise<{ locale: string }> }

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).locale)
  const t = getDictionary(locale)
  return pageMetadata({ locale, path: '/contact', title: t.meta.contactTitle, description: t.meta.contactDescription })
}

export default async function ContactPage({ params }: Props) {
  const locale = toLocale((await params).locale)
  const t = getDictionary(locale)
  const settings = await getSiteSettings(locale)
  const { address, social } = settings

  return (
    <SiteChrome locale={locale} route="/contact">
      <BakeryJsonLd locale={locale} settings={settings} />

      <header className={styles.hero}>
        <PatternField interactive className={styles.heroPattern} scale={48} width={72} height={38} />
        <div className={`container ${styles.heroInner}`}>
          <p className={`eyebrow ${styles.eyebrow}`}>{settings.tagline}</p>
          <h1 className={`display ${styles.title}`}>{t.contact.title}</h1>
          <p className={styles.lead}>{t.contact.lead}</p>
          <OpenStatus hours={settings.hours} locale={locale} variant="block" className={styles.status} />
        </div>
      </header>

      <div className={`on-paper ${styles.body}`}>
        <div className={`container ${styles.grid}`}>
          <section className={`${styles.card} ${styles.addressCard}`} aria-labelledby="c-address">
            <h2 id="c-address" className={styles.cardLabel}>
              <PinIcon aria-hidden /> {t.contact.address}
            </h2>
            <address className={styles.address}>
              <span className={styles.street}>{address.street}</span>
              <span>
                {address.postalCode} {address.city}
              </span>
              <span>{address.country}</span>
            </address>
            <a href={address.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-gold">
              {t.contact.directions}
              <ArrowUpRight />
            </a>
            <div className={`building ${styles.building}`} aria-hidden />
          </section>

          <section className={styles.card} aria-labelledby="c-phone">
            <h2 id="c-phone" className={styles.cardLabel}>
              <PhoneIcon aria-hidden /> {t.contact.phone}
            </h2>
            <a href={telHref(settings.phoneE164)} className={`tabular ${styles.big}`}>
              {settings.phone}
            </a>
            {settings.email && (
              <>
                <h2 className={`${styles.cardLabel} ${styles.spaced}`}>
                  <MailIcon aria-hidden /> {t.contact.email}
                </h2>
                <a href={`mailto:${settings.email}`} className={styles.email}>
                  {settings.email}
                </a>
              </>
            )}
            {(social.instagram || social.facebook) && (
              <>
                <h2 className={`${styles.cardLabel} ${styles.spaced}`}>{t.contact.socialTitle}</h2>
                <ul role="list" className={styles.pills}>
                  {social.instagram && (
                    <li>
                      <a href={social.instagram} target="_blank" rel="noopener noreferrer">
                        <InstagramIcon /> Instagram
                      </a>
                    </li>
                  )}
                  {social.facebook && (
                    <li>
                      <a href={social.facebook} target="_blank" rel="noopener noreferrer">
                        <FacebookIcon /> Facebook
                      </a>
                    </li>
                  )}
                </ul>
              </>
            )}
          </section>

          <section className={`${styles.card} ${styles.hoursCard}`} aria-labelledby="c-hours">
            <h2 id="c-hours" className={styles.cardTitle}>
              {t.contact.hours}
            </h2>
            <OpenStatus hours={settings.hours} locale={locale} variant="line" tone="paper" className={styles.hoursStatus} />
            <HoursTable hours={settings.hours} locale={locale} variant="full" caption={t.contact.hours} />
            {settings.hoursNote && <p className={styles.note}>{settings.hoursNote}</p>}
          </section>

          {settings.deliveryLinks.length > 0 && (
            <section className={`${styles.card} ${styles.deliveryCard}`} aria-labelledby="c-delivery">
              <h2 id="c-delivery" className={styles.cardTitle}>
                {t.contact.deliveryTitle}
              </h2>
              <ul role="list" className={styles.delivery}>
                {settings.deliveryLinks.map((d) => (
                  <li key={d.url}>
                    <a href={d.url} target="_blank" rel="noopener noreferrer">
                      <span>{d.name}</span>
                      <ArrowUpRight />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </SiteChrome>
  )
}
