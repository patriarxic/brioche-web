import { groupBySection } from '@/components/menu/model'
import { localePath, siteUrl } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import type { Locale, MenuCategory, SiteSettings } from '@/lib/types'

const DAY_URI = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(
  (d) => `https://schema.org/${d}`,
)

function Script({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      // JSON-LD must be inline; escape "<" so content can never close the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}

function bakery(locale: Locale, settings: SiteSettings) {
  const base = siteUrl()
  const { address } = settings
  return {
    '@type': 'Bakery',
    '@id': `${base}/#bakery`,
    name: 'Brioche',
    alternateName: 'Brioche — Homemade · Coffee & more',
    slogan: settings.tagline,
    description: settings.heroText,
    url: base + localePath(locale),
    image: `${base}/og.png`,
    logo: `${base}/icon-512.png`,
    telephone: settings.phoneE164,
    ...(settings.email ? { email: settings.email } : {}),
    priceRange: '€',
    servesCuisine: ['Bakery', 'Coffee', 'Brunch'],
    currenciesAccepted: 'EUR',
    address: {
      '@type': 'PostalAddress',
      streetAddress: address.street,
      addressLocality: address.city,
      postalCode: address.postalCode,
      addressCountry: 'GR',
    },
    hasMap: address.mapsUrl,
    hasMenu: base + localePath(locale, '/menu'),
    sameAs: [settings.social.instagram, settings.social.facebook].filter(Boolean),
    openingHoursSpecification: settings.hours
      .filter((h) => !h.closed && h.open && h.close)
      .map((h) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: DAY_URI[h.day], opens: h.open, closes: h.close })),
  }
}

export function BakeryJsonLd({ locale, settings }: { locale: Locale; settings: SiteSettings }) {
  return <Script data={{ '@context': 'https://schema.org', ...bakery(locale, settings) }} />
}

export function MenuJsonLd({
  locale,
  settings,
  menu,
}: {
  locale: Locale
  settings: SiteSettings
  menu: MenuCategory[]
}) {
  const base = siteUrl()
  const t = getDictionary(locale)
  const url = base + localePath(locale, '/menu')
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Menu',
    '@id': `${url}#menu`,
    name: `Brioche — ${t.menu.title}`,
    url,
    inLanguage: locale,
    provider: { '@id': `${base}/#bakery`, '@type': 'Bakery', name: 'Brioche', telephone: settings.phoneE164 },
    hasMenuSection: groupBySection(menu).map((g) => ({
      '@type': 'MenuSection',
      name: t.sections[g.section].label,
      hasMenuSection: g.categories.map((c) => ({
        '@type': 'MenuSection',
        name: c.title,
        url: `${url}#${c.slug}`,
        ...(c.note ? { description: c.note } : {}),
        hasMenuItem: c.items.map((item) => ({
          '@type': 'MenuItem',
          name: item.name,
          ...(item.description ? { description: item.description } : {}),
          ...(item.image ? { image: new URL(item.image.url, base).toString() } : {}),
          offers: { '@type': 'Offer', price: item.price.toFixed(2), priceCurrency: 'EUR' },
        })),
      })),
    })),
  }
  return <Script data={data} />
}
