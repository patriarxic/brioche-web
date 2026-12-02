/**
 * Seed script. Run with `pnpm --filter @brioche/web seed` (after `payload migrate`).
 *
 * Idempotent: categories are upserted by slug, option groups by their internal `name`,
 * menu items by (category, Greek name), globals are overwritten. Re-running resets those
 * documents to the seed values (so do NOT re-run it on production after editors changed
 * content). Documents not present in the seed are left alone. No admin user is created.
 *
 * English comes from `data/translations.en.json` (flat map greek -> english). Missing keys
 * fall back to the Greek string and are counted/printed at the end.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getPayload } from 'payload'

import config from '../payload.config'

const dir = path.dirname(fileURLToPath(import.meta.url))
const readJson = <T>(file: string, fallback: T): T => {
  try {
    return JSON.parse(fs.readFileSync(path.join(dir, 'data', file), 'utf8')) as T
  } catch {
    return fallback
  }
}

type SeedItem = { name: string; tagline: string | null; price: number; modifiers: { label: string; options: string[] }[] }
type SeedCategory = { slug: string; name: string; note: string | null; items: SeedItem[] }
type Section = 'drinks' | 'savory' | 'sweet' | 'fridge'

const menu = readJson<SeedCategory[]>('menu.el.json', [])
const translations = readJson<Record<string, string>>('translations.en.json', {})

const SECTION: Record<string, Section> = {
  kafedes: 'drinks',
  vegan: 'drinks',
  rofimata: 'drinks',
  xymoi: 'drinks',
  smoothies: 'drinks',
  tsai: 'drinks',
  milkshake: 'drinks',
  piroski: 'savory',
  katimeria: 'savory',
  pites: 'savory',
  sfoliates: 'savory',
  koulouria: 'savory',
  sandwiches: 'savory',
  kritsinia: 'savory',
  salates: 'savory',
  tsourekia: 'sweet',
  donuts: 'sweet',
  cookies: 'sweet',
  brookies: 'sweet',
  bares: 'sweet',
  glyka: 'sweet',
  giaourtia: 'sweet',
  galaktokomika: 'fridge',
  anapsiktika: 'fridge',
}

const GREEK = /[Ͱ-Ͽἀ-῿]/
const missing = new Set<string>()
/** English for a Greek string; strings without Greek letters are reused as-is. */
function en(s: string): string {
  if (!GREEK.test(s)) return s
  const t = translations[s]
  if (t && t.trim()) return t
  missing.add(s)
  return s
}

function parseChoice(raw: string): { label: string; price?: number; priceMode?: 'absolute' | 'add' } {
  const m = raw.match(/^(.*?)\s*(\+)?(\d+[.,]\d{2})€$/)
  if (!m) return { label: raw }
  return {
    label: m[1],
    price: Number(m[3].replace(',', '.')),
    priceMode: m[2] ? 'add' : 'absolute',
  }
}

const ctx = { disableRevalidate: true }

async function main() {
  const payload = await getPayload({ config })
  const log = (...a: unknown[]) => console.log('[seed]', ...a)

  /* ---------------------------- categories ---------------------------- */
  const existingCats = await payload.find({
    collection: 'categories',
    locale: 'el',
    pagination: false,
    depth: 0,
  })
  const catIdBySlug = new Map<string, number>(existingCats.docs.map((c) => [c.slug, c.id]))

  for (const [i, c] of menu.entries()) {
    const base = {
      slug: c.slug,
      section: SECTION[c.slug] ?? 'savory',
      order: i * 10,
    }
    const elData = { ...base, title: c.name, note: c.note ?? null }
    let id = catIdBySlug.get(c.slug)
    if (id) {
      await payload.update({ collection: 'categories', id, locale: 'el', data: elData, context: ctx })
    } else {
      const doc = await payload.create({ collection: 'categories', locale: 'el', data: elData, context: ctx })
      id = doc.id
      catIdBySlug.set(c.slug, id)
    }
    await payload.update({
      collection: 'categories',
      id,
      locale: 'en',
      data: { title: en(c.name), note: c.note ? en(c.note) : null },
      context: ctx,
    })
  }
  log(`categories: ${menu.length}`)

  /* ------------------------- option groups ---------------------------- */
  type ParsedGroup = {
    label: string
    choices: ReturnType<typeof parseChoice>[]
    name: string
  }
  const groupsByKey = new Map<string, ParsedGroup>()
  const usedNames = new Set<string>()
  let groupUses = 0
  for (const c of menu) {
    for (const it of c.items) {
      for (const g of it.modifiers) {
        groupUses++
        const key = JSON.stringify([g.label, g.options])
        if (groupsByKey.has(key)) continue
        const choices = g.options.map(parseChoice)
        const summary = choices
          .map((ch) =>
            ch.price === undefined
              ? ch.label
              : `${ch.label} ${ch.priceMode === 'add' ? '+' : ''}${ch.price.toFixed(2)}`.trim(),
          )
          .join(' / ')
        let name = `${g.label} — ${summary}`
        if (name.length > 110) name = name.slice(0, 107) + '...'
        let unique = name
        for (let n = 2; usedNames.has(unique); n++) unique = `${name} #${n}`
        usedNames.add(unique)
        groupsByKey.set(key, { label: g.label, choices, name: unique })
      }
    }
  }

  const existingGroups = await payload.find({
    collection: 'option-groups',
    locale: 'el',
    pagination: false,
    depth: 0,
  })
  const groupIdByName = new Map<string, number>(existingGroups.docs.map((g) => [g.name, g.id]))
  const groupIdByKey = new Map<string, number>()

  for (const [key, g] of groupsByKey) {
    const elChoices = g.choices.map((ch) => ({ ...ch }))
    const elData = { name: g.name, label: g.label, choices: elChoices }
    let id = groupIdByName.get(g.name)
    let doc
    if (id) {
      doc = await payload.update({ collection: 'option-groups', id, locale: 'el', data: elData, context: ctx })
    } else {
      doc = await payload.create({ collection: 'option-groups', locale: 'el', data: elData, context: ctx })
      id = doc.id
    }
    groupIdByKey.set(key, id)
    // Keep the array row ids from the `el` write so `en` updates the same rows.
    const rows = doc.choices ?? []
    await payload.update({
      collection: 'option-groups',
      id,
      locale: 'en',
      data: {
        label: en(g.label),
        choices: g.choices.map((ch, i) => ({
          id: rows[i]?.id,
          label: en(ch.label),
          ...(ch.price !== undefined ? { price: ch.price, priceMode: ch.priceMode } : {}),
        })),
      },
      context: ctx,
    })
  }
  log(`option groups: ${groupsByKey.size} distinct (from ${groupUses} uses)`)

  /* ------------------------------ items ------------------------------- */
  const existingItems = await payload.find({
    collection: 'menu-items',
    locale: 'el',
    pagination: false,
    depth: 0,
  })
  const itemIds = new Map<string, number[]>()
  for (const it of existingItems.docs) {
    const catId = typeof it.category === 'object' ? it.category.id : it.category
    const k = `${catId}|${it.name}`
    itemIds.set(k, [...(itemIds.get(k) ?? []), it.id])
  }

  let itemCount = 0
  for (const c of menu) {
    const categoryId = catIdBySlug.get(c.slug)!
    for (const [i, it] of c.items.entries()) {
      const optionGroups = it.modifiers.map((g) => groupIdByKey.get(JSON.stringify([g.label, g.options]))!)
      const elData = {
        name: it.name,
        description: it.tagline ?? null,
        price: it.price,
        category: categoryId,
        optionGroups,
        available: true,
        order: i * 10,
      }
      const existing = itemIds.get(`${categoryId}|${it.name}`)?.shift()
      let id: number
      if (existing) {
        await payload.update({ collection: 'menu-items', id: existing, locale: 'el', data: elData, context: ctx })
        id = existing
      } else {
        const doc = await payload.create({ collection: 'menu-items', locale: 'el', data: elData, context: ctx })
        id = doc.id
      }
      await payload.update({
        collection: 'menu-items',
        id,
        locale: 'en',
        data: { name: en(it.name), description: it.tagline ? en(it.tagline) : null },
        context: ctx,
      })
      itemCount++
    }
  }
  log(`menu items: ${itemCount}`)

  /* ---------------------------- site settings -------------------------- */
  const aboutEl = [
    'Στο Brioche ζυμώνουμε καθημερινά: τσουρέκια, πιροσκί, κατιμέρια, cookies και γλυκά, όλα χειροποίητα.',
    'Self service, με φρέσκο καφέ και ό,τι χρειάζεσαι για το πρωινό, το διάλειμμα ή το τραπέζι σου.',
  ]
  const aboutEn = [
    'At Brioche we bake every day: tsoureki, piroshki, katimeria, cookies and sweets, all made by hand.',
    'Self service, with fresh coffee and everything you need for breakfast, a break or your table.',
  ]
  type Day = '0' | '1' | '2' | '3' | '4' | '5' | '6'
  const hours: { day: Day; closed: boolean; open?: string; close?: string }[] = [
    { day: '0', closed: true },
    ...(['1', '2', '3', '4', '5'] as Day[]).map((day) => ({ day, closed: false, open: '06:00', close: '21:00' })),
    { day: '6', closed: false, open: '06:00', close: '16:00' },
  ]

  const settingsEl = await payload.updateGlobal({
    slug: 'site-settings',
    locale: 'el',
    context: ctx,
    data: {
      tagline: 'Homemade · Coffee & more',
      heroTitle: 'Χειροποίητο brioche, κάθε μέρα.',
      heroText: 'Φρέσκο brioche σε κάθε μορφή, καφές και πολλά ακόμα — στην καρδιά της Ξάνθης.',
      aboutTitle: 'Butter. Cream. Happiness.',
      aboutParagraphs: aboutEl.map((text) => ({ text })),
      address: {
        street: 'Σμύρνης 16',
        city: 'Ξάνθη',
        postalCode: '67131',
        country: 'Ελλάδα',
        mapsUrl:
          'https://www.google.com/maps/search/?api=1&query=Brioche+%CE%A3%CE%BC%CF%8D%CF%81%CE%BD%CE%B7%CF%82+16+%CE%9E%CE%AC%CE%BD%CE%B8%CE%B7',
      },
      phone: '2541 181818',
      phoneE164: '+302541181818',
      social: {
        instagram: 'https://www.instagram.com/brioche__shop',
        facebook: 'https://www.facebook.com/brioche.xanthi',
      },
      deliveryLinks: [
        { name: 'efood', url: 'https://www.e-food.gr/delivery/ksanthi/brioche-7940484' },
        { name: 'Wolt', url: 'https://wolt.com/el/grc/xanthi/restaurant/briochexanthi' },
        { name: 'BOX', url: 'https://box.gr/delivery/xanthi/brioche' },
        { name: 'Fagi.gr', url: 'https://www.fagi.gr/xanthi/eshops/brioche' },
      ],
      hours,
      hoursNote: 'Τελευταίες παραγγελίες 15 λεπτά πριν το κλείσιμο.',
    },
  })
  const aboutRows = settingsEl.aboutParagraphs ?? []
  await payload.updateGlobal({
    slug: 'site-settings',
    locale: 'en',
    context: ctx,
    data: {
      tagline: 'Homemade · Coffee & more',
      heroTitle: 'Handcrafted brioche, every day.',
      heroText: 'Fresh brioche in every form, coffee and more — in the heart of Xanthi.',
      aboutTitle: 'Butter. Cream. Happiness.',
      aboutParagraphs: aboutEn.map((text, i) => ({ id: aboutRows[i]?.id, text })),
      address: {
        street: 'Smyrnis 16',
        city: 'Xanthi',
        postalCode: '67131',
        country: 'Greece',
        mapsUrl: settingsEl.address.mapsUrl,
      },
      hoursNote: 'Last orders 15 minutes before closing.',
    },
  })
  log('site-settings: el + en')

  /* ------------------------------ report ------------------------------- */
  log(`missing English translations: ${missing.size}`)
  if (missing.size) {
    for (const s of [...missing].slice(0, 40)) log('  missing:', s)
    if (missing.size > 40) log(`  ... and ${missing.size - 40} more`)
  }
}

// Top-level await: `payload run` exits as soon as the imported module finishes evaluating.
try {
  await main()
  process.exit(0)
} catch (err) {
  console.error(err)
  process.exit(1)
}
