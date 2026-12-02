import type { Metadata } from 'next'

import { SiteChrome } from '@/components/layout/SiteChrome'
import { MenuBrowser } from '@/components/menu/MenuBrowser'
import styles from '@/components/menu/Menu.module.css'
import { OpenStatus } from '@/components/hours/OpenStatus'
import { MenuJsonLd } from '@/components/seo/JsonLd'
import { Pattern, PatternField } from '@/components/pattern'
import { LOCALES, toLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { pageMetadata } from '@/i18n/metadata'
import { getMenu, getSiteSettings } from '@/lib/data'

type Props = { params: Promise<{ locale: string }> }

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = toLocale((await params).locale)
  const t = getDictionary(locale)
  return pageMetadata({ locale, path: '/menu', title: t.meta.menuTitle, description: t.meta.menuDescription })
}

export default async function MenuPage({ params }: Props) {
  const locale = toLocale((await params).locale)
  const t = getDictionary(locale)
  const [menu, settings] = await Promise.all([getMenu(locale), getSiteSettings(locale)])

  return (
    <SiteChrome locale={locale} route="/menu">
      <MenuJsonLd locale={locale} settings={settings} menu={menu} />
      <header className={styles.intro}>
        <PatternField interactive className={styles.introPattern} scale={48} width={66} height={32} align="end" />
        <div className={`container ${styles.introInner}`}>
          <div>
            <p className={`eyebrow ${styles.introEyebrow}`}>{settings.tagline}</p>
            <h1 className={`display ${styles.introTitle}`}>{t.menu.title}</h1>
          </div>
          <div className={styles.introMeta}>
            <p>{t.menu.lead}</p>
            <OpenStatus hours={settings.hours} locale={locale} variant="line" className={styles.introStatus} />
          </div>
        </div>
      </header>
      <MenuBrowser
        menu={menu}
        locale={locale}
        deliveryLinks={settings.deliveryLinks}
        bannerBlob={<Pattern variant="cluster" />}
      />
    </SiteChrome>
  )
}
