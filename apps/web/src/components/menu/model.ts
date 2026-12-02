import type { MenuCategory, MenuItem, MenuSection } from '@/lib/types'

export const SECTION_ORDER: MenuSection[] = ['drinks', 'savory', 'sweet', 'fridge']

export interface SectionGroup {
  section: MenuSection
  categories: MenuCategory[]
  itemCount: number
}

/** Categories grouped by section, sections in fixed order, categories in CMS order. Empty ones dropped. */
export function groupBySection(menu: MenuCategory[]): SectionGroup[] {
  return SECTION_ORDER.map((section) => {
    const categories = menu.filter((c) => c.section === section && c.items.length > 0)
    return { section, categories, itemCount: categories.reduce((n, c) => n + c.items.length, 0) }
  }).filter((g) => g.categories.length > 0)
}

export function sectionAnchor(section: MenuSection): string {
  return `section-${section}`
}

/**
 * The price to show on the row. When a group sets the price absolutely (e.g. sizes) and those
 * prices differ, the row reads "from <lowest>".
 */
export function displayPrice(item: MenuItem): { price: number; from: boolean } {
  const absolute = item.optionGroups.flatMap((g) =>
    g.choices.filter((c) => c.priceMode === 'absolute' && typeof c.price === 'number').map((c) => c.price!),
  )
  if (absolute.length === 0) return { price: item.price, from: false }
  const min = Math.min(item.price, ...absolute)
  const max = Math.max(...absolute)
  return { price: min, from: max > min }
}
