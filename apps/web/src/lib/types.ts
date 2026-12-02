/**
 * Frontend data contract.
 *
 * Pages and components only ever import these types and the functions in `./data`.
 * `./data` is the single place that talks to Payload, so the CMS schema can evolve
 * without touching the UI.
 */

export const LOCALES = ['el', 'en'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'el'

/** Top-level grouping of menu categories, used for the first level of menu navigation. */
export type MenuSection = 'drinks' | 'savory' | 'sweet' | 'fridge'

export interface OptionChoice {
  label: string
  /** Price in EUR. Meaning depends on `priceMode`. Absent = no price effect. */
  price?: number
  /** 'absolute' = this choice sets the item price (e.g. sizes); 'add' = surcharge on top. */
  priceMode?: 'absolute' | 'add'
}

/** A customisation group shown in the item detail (size, sugar, milk, extras…). */
export interface OptionGroup {
  id: string
  label: string
  choices: OptionChoice[]
}

export interface MenuImage {
  url: string
  alt: string
  width: number
  height: number
}

export interface MenuItem {
  id: string
  name: string
  /** Short one-line description / tagline. */
  description?: string
  /** Base ("from") price in EUR. */
  price: number
  image?: MenuImage
  featured: boolean
  optionGroups: OptionGroup[]
}

export interface MenuCategory {
  id: string
  /** URL-safe, stable, same in every locale (e.g. "tsourekia"). Used for #anchors. */
  slug: string
  title: string
  /** Optional note under the category title (e.g. "All coffees are served with water"). */
  note?: string
  section: MenuSection
  items: MenuItem[]
}

/** 0 = Sunday … 6 = Saturday (same as Date#getDay). */
export interface OpeningDay {
  day: 0 | 1 | 2 | 3 | 4 | 5 | 6
  closed: boolean
  /** "HH:mm", 24h, Europe/Athens. Present when not closed. */
  open?: string
  close?: string
}

export interface DeliveryLink {
  name: string
  url: string
}

export interface SiteSettings {
  /** Short brand line, e.g. "Homemade · Coffee & more". */
  tagline: string
  /** Hero heading + paragraph on the home page. */
  heroTitle: string
  heroText: string
  /** "About Brioche" block: heading + paragraphs (plain text, one string per paragraph). */
  aboutTitle: string
  aboutParagraphs: string[]
  address: {
    street: string
    city: string
    postalCode: string
    country: string
    /** Link to Google Maps for directions. */
    mapsUrl: string
  }
  /** Display form, e.g. "2541 181818". */
  phone: string
  /** E.164 for tel: links, e.g. "+302541181818". */
  phoneE164: string
  email?: string
  social: {
    instagram?: string
    facebook?: string
  }
  deliveryLinks: DeliveryLink[]
  /** Always 7 entries, one per day, ordered by `day` 0..6. */
  hours: OpeningDay[]
  hoursNote?: string
}
