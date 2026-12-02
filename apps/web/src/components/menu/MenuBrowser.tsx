'use client'

import Image from 'next/image'
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react'

import { CloseIcon, PlusIcon, SearchIcon, SECTION_ICONS } from '@/components/icons'
import { getDictionary } from '@/i18n/dictionaries'
import { formatPrice, langFor, normalizeText } from '@/i18n/format'
import type { DeliveryLink, Locale, MenuCategory, MenuItem, MenuSection } from '@/lib/types'
import { ItemSheet } from './ItemSheet'
import styles from './Menu.module.css'
import { displayPrice, groupBySection, sectionAnchor, type SectionGroup } from './model'

type Props = {
  menu: MenuCategory[]
  locale: Locale
  deliveryLinks: DeliveryLink[]
  /** Decorative cut-out cluster drawn in each section banner (server-rendered, so its data stays out of this bundle). */
  bannerBlob: ReactNode
}

type Active = { section: MenuSection; slug: string }

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * The full menu, server-rendered for SEO and enhanced on the client with a sticky two-level
 * navigation (sections → categories) with scroll-spy, instant search and an options sheet.
 */
export function MenuBrowser({ menu, locale, deliveryLinks, bannerBlob }: Props) {
  const t = getDictionary(locale)
  const groups = useMemo(() => groupBySection(menu), [menu])

  /* ---------- search ---------- */
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const deferredQuery = useDeferredValue(query)
  const index = useMemo(() => {
    const map = new Map<string, string>()
    for (const c of menu)
      for (const i of c.items) map.set(i.id, normalizeText(`${i.name} ${i.description ?? ''} ${c.title}`))
    return map
  }, [menu])

  const tokens = useMemo(() => normalizeText(deferredQuery).split(/\s+/).filter(Boolean), [deferredQuery])
  const searching = tokens.length > 0
  const visible: SectionGroup[] = useMemo(() => {
    if (!searching) return groups
    return groups
      .map((g) => {
        const categories = g.categories
          .map((c) => ({ ...c, items: c.items.filter((i) => tokens.every((tk) => index.get(i.id)!.includes(tk))) }))
          .filter((c) => c.items.length > 0)
        return { ...g, categories, itemCount: categories.reduce((n, c) => n + c.items.length, 0) }
      })
      .filter((g) => g.categories.length > 0)
  }, [groups, index, searching, tokens])
  const resultCount = visible.reduce((n, g) => n + g.itemCount, 0)

  /* ---------- scroll-spy ---------- */
  const rootRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const chipsRef = useRef<HTMLUListElement>(null)
  const treeRef = useRef<HTMLDivElement>(null)
  const lockRef = useRef<number | null>(null)
  const prevSectionRef = useRef<MenuSection | null>(null)
  const first = groups[0]
  const [active, setActive] = useState<Active | null>(
    first ? { section: first.section, slug: first.categories[0].slug } : null,
  )

  const spyOffset = useCallback(() => {
    const bar = barRef.current
    const barVisible = bar && bar.offsetParent !== null
    return (barVisible ? bar.getBoundingClientRect().height : 0) + 24
  }, [])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    // Keep the CSS scroll-margin in sync with the real sticky bar height.
    const bar = barRef.current
    const ro = new ResizeObserver(() => {
      root.style.setProperty('--bar-h', `${bar && bar.offsetParent !== null ? bar.offsetHeight : 0}px`)
    })
    if (bar) ro.observe(bar)

    let frame = 0
    const update = () => {
      frame = 0
      if (lockRef.current !== null) return
      const cats = root.querySelectorAll<HTMLElement>('[data-category]')
      if (cats.length === 0) return
      // A category becomes active once its top crosses a line a little below the sticky bar.
      const line = spyOffset() + Math.min(140, window.innerHeight * 0.2)
      let current = cats[0]
      for (const el of cats) {
        if (el.getBoundingClientRect().top - line <= 1) current = el
        else break
      }
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      if (atBottom) current = cats[cats.length - 1]
      const next = { section: current.dataset.section as MenuSection, slug: current.id }
      setActive((prev) => (prev && prev.slug === next.slug ? prev : next))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      ro.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [spyOffset, visible])

  // Deep link (#category): re-align once after hydration, now that the sticky bar height is known.
  useEffect(() => {
    const root = rootRef.current
    const bar = barRef.current
    const hash = window.location.hash.slice(1)
    const target = hash ? document.getElementById(decodeURIComponent(hash)) : null
    if (!root || !target || !root.contains(target)) return
    root.style.setProperty('--bar-h', `${bar && bar.offsetParent !== null ? bar.offsetHeight : 0}px`)
    target.scrollIntoView({ block: 'start' })
  }, [])

  // Keep the active chip / tree link visible inside their own scrolling containers.
  useEffect(() => {
    if (!active) return
    // A new section swaps the chip list: jump there instantly instead of animating from the old offset.
    const sectionChanged = prevSectionRef.current !== active.section
    prevSectionRef.current = active.section
    const behavior: ScrollBehavior = prefersReducedMotion() || sectionChanged ? 'auto' : 'smooth'
    const chips = chipsRef.current
    const chip = chips?.querySelector<HTMLElement>(`[data-slug="${active.slug}"]`)
    if (chips && chip) {
      chips.scrollTo({ left: chip.offsetLeft - chips.clientWidth / 2 + chip.offsetWidth / 2, behavior })
    }
    const tree = treeRef.current
    const link = tree?.querySelector<HTMLElement>(`[data-slug="${active.slug}"]`)
    if (tree && link && tree.scrollHeight > tree.clientHeight) {
      const top = link.offsetTop - tree.clientHeight / 2
      tree.scrollTo({ top, behavior })
    }
  }, [active])

  /** Smooth-scroll to a section/category without polluting history. */
  const jumpTo = (e: MouseEvent<HTMLAnchorElement>, id: string, next: Active) => {
    const el = document.getElementById(id)
    if (!el) return
    e.preventDefault()
    setActive(next)
    if (lockRef.current) window.clearTimeout(lockRef.current)
    lockRef.current = window.setTimeout(() => {
      lockRef.current = null
      window.dispatchEvent(new Event('scroll'))
    }, 900)
    el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
    history.replaceState(null, '', `#${id}`)
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1')
    el.focus({ preventScroll: true })
  }

  /* ---------- search open/close ---------- */
  const searchInputRef = useRef<HTMLInputElement>(null)
  const searchToggleRef = useRef<HTMLButtonElement>(null)
  const wasSearching = useRef(false)

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus()
  }, [searchOpen])

  // When a search starts, bring the results (top of the menu) into view.
  useEffect(() => {
    if (searching && !wasSearching.current) {
      const root = rootRef.current
      if (root && root.getBoundingClientRect().top < 0) {
        window.scrollTo({ top: window.scrollY + root.getBoundingClientRect().top, behavior: 'auto' })
      }
    }
    wasSearching.current = searching
  }, [searching])

  const closeSearch = () => {
    setQuery('')
    setSearchOpen(false)
    requestAnimationFrame(() => searchToggleRef.current?.focus())
  }

  const onSearchKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      if (query) setQuery('')
      else if (searchOpen) closeSearch()
    }
  }

  /* ---------- item sheet ---------- */
  const [sheet, setSheet] = useState<{ item: MenuItem; category: string } | null>(null)

  const activeGroup = groups.find((g) => g.section === active?.section) ?? groups[0]

  return (
    <div ref={rootRef} className={`on-paper ${styles.browser}`}>
      {/* ---------- Mobile / tablet sticky bar ---------- */}
      <div ref={barRef} className={styles.bar} data-searching={searchOpen || undefined}>
        <div className={`container ${styles.barRow}`}>
          {searchOpen ? (
            <div className={styles.searchField} role="search">
              <SearchIcon className={styles.searchIcon} />
              <label htmlFor="menu-search-m" className="visually-hidden">
                {t.menu.search}
              </label>
              <input
                ref={searchInputRef}
                id="menu-search-m"
                type="search"
                inputMode="search"
                enterKeyHint="search"
                autoComplete="off"
                placeholder={t.menu.searchPlaceholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onSearchKey}
              />
              <button type="button" className={styles.iconBtn} onClick={closeSearch}>
                <CloseIcon width={22} height={22} />
                <span className="visually-hidden">{t.menu.closeSearch}</span>
              </button>
            </div>
          ) : (
            <>
              <nav aria-label={t.menu.sectionsNav} className={styles.tabs}>
                <ul role="list">
                  {groups.map((g) => (
                    <li key={g.section}>
                      <a
                        href={`#${sectionAnchor(g.section)}`}
                        aria-current={active?.section === g.section ? 'true' : undefined}
                        onClick={(e) =>
                          jumpTo(e, sectionAnchor(g.section), { section: g.section, slug: g.categories[0].slug })
                        }
                      >
                        {t.sections[g.section].short}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
              <button
                ref={searchToggleRef}
                type="button"
                className={styles.iconBtn}
                onClick={() => setSearchOpen(true)}
                aria-expanded={false}
              >
                <SearchIcon width={22} height={22} />
                <span className="visually-hidden">{t.menu.search}</span>
              </button>
            </>
          )}
        </div>
        {!searchOpen && activeGroup && (
          <nav aria-label={`${t.menu.categoriesNav}: ${t.sections[activeGroup.section].label}`} className={styles.chips}>
            <ul role="list" ref={chipsRef}>
              {activeGroup.categories.map((c) => (
                <li key={c.slug}>
                  <a
                    href={`#${c.slug}`}
                    data-slug={c.slug}
                    aria-current={active?.slug === c.slug ? 'true' : undefined}
                    onClick={(e) => jumpTo(e, c.slug, { section: c.section, slug: c.slug })}
                  >
                    {c.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>

      <div className={`container ${styles.layout}`}>
        {/* ---------- Desktop sidebar ---------- */}
        <aside className={styles.sidebar}>
          <div className={styles.sideSearch} role="search">
            <SearchIcon className={styles.searchIcon} />
            <label htmlFor="menu-search-d" className="visually-hidden">
              {t.menu.search}
            </label>
            <input
              id="menu-search-d"
              type="search"
              autoComplete="off"
              placeholder={t.menu.searchPlaceholder}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onSearchKey}
            />
            {query && (
              <button type="button" className={styles.iconBtn} onClick={() => setQuery('')}>
                <CloseIcon width={18} height={18} />
                <span className="visually-hidden">{t.menu.clearSearch}</span>
              </button>
            )}
          </div>
          <div ref={treeRef} className={styles.tree}>
            <nav aria-label={t.menu.sectionsNav}>
              <ul role="list">
                {visible.map((g) => {
                  const Icon = SECTION_ICONS[g.section]
                  return (
                    <li key={g.section}>
                      <a
                        href={`#${sectionAnchor(g.section)}`}
                        className={styles.treeSection}
                        aria-current={active?.section === g.section ? 'true' : undefined}
                        onClick={(e) =>
                          jumpTo(e, sectionAnchor(g.section), { section: g.section, slug: g.categories[0].slug })
                        }
                      >
                        <Icon className={styles.treeIcon} />
                        {t.sections[g.section].label}
                      </a>
                      <ul role="list">
                        {g.categories.map((c) => (
                          <li key={c.slug}>
                            <a
                              href={`#${c.slug}`}
                              data-slug={c.slug}
                              className={styles.treeCat}
                              aria-current={active?.slug === c.slug ? 'true' : undefined}
                              onClick={(e) => jumpTo(e, c.slug, { section: c.section, slug: c.slug })}
                            >
                              <span>{c.title}</span>
                              <span className={styles.treeCount}>{c.items.length}</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </li>
                  )
                })}
              </ul>
            </nav>
          </div>
        </aside>

        {/* ---------- Menu ---------- */}
        <div className={styles.content} data-searching={searching || undefined}>
          <p className="visually-hidden" aria-live="polite">
            {searching ? (resultCount ? t.menu.resultCount(resultCount) : t.menu.noResults(deferredQuery)) : ''}
          </p>
          {searching && (
            <div className={styles.searchSummary} aria-hidden>
              {resultCount ? t.menu.resultCount(resultCount) : null}
            </div>
          )}
          {searching && resultCount === 0 && (
            <div className={styles.empty}>
              <p>{t.menu.noResults(deferredQuery)}</p>
              <button type="button" className="btn btn-green" onClick={() => setQuery('')}>
                {t.menu.clearSearch}
              </button>
            </div>
          )}

          {visible.map((g) => {
            const Icon = SECTION_ICONS[g.section]
            return (
              <section
                key={g.section}
                id={sectionAnchor(g.section)}
                className={styles.section}
                aria-labelledby={`${sectionAnchor(g.section)}-title`}
              >
                <div className={styles.sectionBanner}>
                  <div className={styles.bannerBlob} aria-hidden>
                    {bannerBlob}
                  </div>
                  <Icon className={styles.bannerIcon} />
                  <h2 id={`${sectionAnchor(g.section)}-title`} className={styles.bannerTitle}>
                    {t.sections[g.section].label}
                  </h2>
                  <p className={styles.bannerCount}>{t.menu.itemCount(g.itemCount)}</p>
                </div>

                {g.categories.map((c) => (
                  <section
                    key={c.slug}
                    id={c.slug}
                    data-category
                    data-section={c.section}
                    className={styles.category}
                    aria-labelledby={`${c.slug}-title`}
                  >
                    <header className={styles.categoryHead}>
                      <h3 id={`${c.slug}-title`} className={styles.categoryTitle} lang={langFor(c.title, locale)}>
                        {c.title}
                      </h3>
                      {c.note && <p className={styles.categoryNote}>{c.note}</p>}
                    </header>
                    <ul role="list" className={styles.items}>
                      {c.items.map((item) => (
                        <li key={item.id}>
                          <ItemRow
                            item={item}
                            locale={locale}
                            onOpen={() => setSheet({ item, category: c.title })}
                          />
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </section>
            )
          })}
          <p className={styles.priceNote}>{t.menu.priceNote}</p>
        </div>
      </div>

      <ItemSheet
        item={sheet?.item ?? null}
        category={sheet?.category}
        locale={locale}
        deliveryLinks={deliveryLinks}
        onClose={() => setSheet(null)}
      />
    </div>
  )
}

function ItemRow({ item, locale, onOpen }: { item: MenuItem; locale: Locale; onOpen: () => void }) {
  const t = getDictionary(locale)
  const { price, from } = displayPrice(item)
  const hasOptions = item.optionGroups.length > 0
  const body = (
    <>
      {item.image && (
        <Image
          src={item.image.url}
          alt=""
          width={112}
          height={112}
          sizes="56px"
          className={styles.thumb}
        />
      )}
      <span className={styles.itemMain}>
        <span className={styles.itemName} lang={langFor(item.name, locale)}>
          {item.name}
        </span>
        {item.description && <span className={styles.itemDesc}>{item.description}</span>}
        {hasOptions && (
          <span className={styles.itemOpts}>
            <PlusIcon width={14} height={14} />
            {t.menu.options(item.optionGroups.length)}
          </span>
        )}
      </span>
      <span className={`tabular ${styles.itemPrice}`}>
        {from && <span className={styles.itemFrom}>{t.menu.from}</span>}
        {formatPrice(price, locale)}
      </span>
    </>
  )
  return hasOptions ? (
    <button type="button" className={`${styles.itemRow} ${styles.itemButton}`} onClick={onOpen} aria-haspopup="dialog">
      {body}
    </button>
  ) : (
    <div className={styles.itemRow}>{body}</div>
  )
}
