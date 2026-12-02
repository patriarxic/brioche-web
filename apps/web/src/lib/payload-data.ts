/**
 * Payload-backed implementation of the data contract in `./types`.
 * Same exports/signatures as `./data` (getMenu, getSiteSettings).
 *
 * The public functions are wrapped in Next's data cache (`unstable_cache`) and tagged
 * (`menu`, `site-settings`); the Payload collection/global hooks call
 * `revalidateTag` for the matching tag (see `src/hooks/revalidate.ts`).
 * The uncached cores (`fetchMenu`, `fetchSiteSettings`) are exported
 * too so they can run outside a Next request (scripts, tests).
 */
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import config from '@payload-config'

import type { Category, Media, SiteSetting } from '@/payload-types'
import type {
  Locale,
  MenuCategory,
  MenuImage,
  MenuItem,
  OpeningDay,
  OptionChoice,
  OptionGroup,
  SiteSettings,
} from './types'

const nonEmpty = (v: string | null | undefined): string | undefined => (v ? v : undefined)

function mapImage(image: number | Media | null | undefined): MenuImage | undefined {
  if (!image || typeof image !== 'object' || !image.url) return undefined
  const size = image.sizes?.large?.url ? image.sizes.large : image.sizes?.card?.url ? image.sizes.card : null
  const url = size?.url ?? image.url
  return {
    url,
    alt: image.alt ?? '',
    width: (size?.width ?? image.width) || 0,
    height: (size?.height ?? image.height) || 0,
  }
}

type OptionGroupDoc = Exclude<NonNullable<import('@/payload-types').MenuItem['optionGroups']>[number], number>

function mapOptionGroup(g: OptionGroupDoc): OptionGroup {
  return {
    id: String(g.id),
    label: g.label,
    choices: (g.choices ?? []).map((c): OptionChoice => {
      const choice: OptionChoice = { label: c.label }
      if (typeof c.price === 'number') {
        choice.price = c.price
        choice.priceMode = c.priceMode === 'absolute' ? 'absolute' : 'add'
      }
      return choice
    }),
  }
}

export async function fetchMenu(locale: Locale): Promise<MenuCategory[]> {
  const payload = await getPayload({ config })

  const [categories, items] = await Promise.all([
    payload.find({
      collection: 'categories',
      locale,
      sort: ['order', 'createdAt'],
      pagination: false,
      depth: 0,
    }),
    payload.find({
      collection: 'menu-items',
      locale,
      where: { available: { not_equals: false } },
      sort: ['order', 'createdAt'],
      pagination: false,
      depth: 2,
    }),
  ])

  const byCategory = new Map<number, MenuItem[]>()
  for (const it of items.docs) {
    const categoryId = typeof it.category === 'object' ? it.category.id : it.category
    const mapped: MenuItem = {
      id: String(it.id),
      name: it.name,
      description: nonEmpty(it.description),
      price: it.price,
      image: mapImage(it.image),
      featured: Boolean(it.featured),
      optionGroups: (it.optionGroups ?? [])
        .filter((g): g is OptionGroupDoc => typeof g === 'object' && g !== null)
        .map(mapOptionGroup),
    }
    const list = byCategory.get(categoryId)
    if (list) list.push(mapped)
    else byCategory.set(categoryId, [mapped])
  }

  return categories.docs
    .map((c: Category): MenuCategory => ({
      id: String(c.id),
      slug: c.slug,
      title: c.title,
      note: nonEmpty(c.note),
      section: c.section,
      items: byCategory.get(c.id) ?? [],
    }))
    .filter((c) => c.items.length > 0)
}

function mapHours(hours: SiteSetting['hours']): OpeningDay[] {
  const byDay = new Map<number, NonNullable<SiteSetting['hours']>[number]>()
  for (const h of hours ?? []) byDay.set(Number(h.day), h)
  return ([0, 1, 2, 3, 4, 5, 6] as const).map((day): OpeningDay => {
    const h = byDay.get(day)
    if (!h || h.closed || !h.open || !h.close) return { day, closed: true }
    return { day, closed: false, open: h.open, close: h.close }
  })
}

export async function fetchSiteSettings(locale: Locale): Promise<SiteSettings> {
  const payload = await getPayload({ config })
  const s = await payload.findGlobal({ slug: 'site-settings', locale, depth: 0 })
  return {
    tagline: s.tagline,
    heroTitle: s.heroTitle,
    heroText: s.heroText,
    aboutTitle: s.aboutTitle,
    aboutParagraphs: (s.aboutParagraphs ?? []).map((p) => p.text).filter(Boolean),
    address: {
      street: s.address.street,
      city: s.address.city,
      postalCode: s.address.postalCode,
      country: s.address.country,
      mapsUrl: s.address.mapsUrl,
    },
    phone: s.phone,
    phoneE164: s.phoneE164,
    email: nonEmpty(s.email),
    social: {
      instagram: nonEmpty(s.social?.instagram),
      facebook: nonEmpty(s.social?.facebook),
    },
    deliveryLinks: (s.deliveryLinks ?? []).map((l) => ({ name: l.name, url: l.url })),
    hours: mapHours(s.hours),
    hoursNote: nonEmpty(s.hoursNote),
  }
}

/* ------------------------------ cached API ------------------------------ */

const cachedMenu = unstable_cache(fetchMenu, ['payload-menu'], { tags: ['menu'] })
const cachedSiteSettings = unstable_cache(fetchSiteSettings, ['payload-site-settings'], {
  tags: ['site-settings'],
})

export async function getMenu(locale: Locale): Promise<MenuCategory[]> {
  return cachedMenu(locale)
}

export async function getSiteSettings(locale: Locale): Promise<SiteSettings> {
  return cachedSiteSettings(locale)
}
