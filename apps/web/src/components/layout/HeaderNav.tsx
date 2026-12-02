'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'

import { ArrowUpRight, CloseIcon, MenuIcon } from '@/components/icons'
import { localePath, stripLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import type { DeliveryLink, Locale } from '@/lib/types'
import { LanguageSwitch } from './LanguageSwitch'
import styles from './SiteHeader.module.css'

type Props = { locale: Locale; deliveryLinks: DeliveryLink[] }

export function HeaderNav({ locale, deliveryLinks }: Props) {
  const t = getDictionary(locale)
  const path = stripLocale(usePathname() || '/')
  const [open, setOpen] = useState(false)
  const [openedAt, setOpenedAt] = useState(path)
  const panelId = useId()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  // Close the panel when the route changes (state derived during render, no effect needed).
  if (open && openedAt !== path) {
    setOpen(false)
  }

  const links = [
    { href: localePath(locale, '/menu'), label: t.nav.menu, active: path === '/menu' },
    { href: localePath(locale, '/contact'), label: t.nav.contact, active: path === '/contact' },
  ]

  useEffect(() => {
    if (!open) return
    panelRef.current?.querySelector<HTMLElement>('a, button')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node
      if (!panelRef.current?.contains(target) && !buttonRef.current?.contains(target)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  const toggle = () => {
    setOpenedAt(path)
    setOpen((o) => !o)
  }

  return (
    <>
      <nav className={styles.desktopNav} aria-label={t.nav.label}>
        <ul role="list" className={styles.links}>
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className={styles.link} aria-current={l.active ? 'page' : undefined}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <LanguageSwitch locale={locale} className={styles.lang} />
        <Link href={`${localePath(locale)}#order`} className={`btn btn-gold ${styles.cta}`}>
          {t.nav.order}
        </Link>
      </nav>

      <button
        ref={buttonRef}
        type="button"
        className={styles.burger}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggle}
      >
        {open ? <CloseIcon width={24} height={24} /> : <MenuIcon width={24} height={24} />}
        <span className="visually-hidden">{open ? t.nav.close : t.nav.open}</span>
      </button>

      <div ref={panelRef} id={panelId} className={styles.panel} data-open={open} hidden={!open}>
        <nav aria-label={t.nav.label} className="container">
          <ul role="list" className={styles.panelLinks}>
            <li>
              <Link href={localePath(locale)} aria-current={path === '' ? 'page' : undefined} onClick={() => setOpen(false)}>
                {t.nav.home}
              </Link>
            </li>
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} aria-current={l.active ? 'page' : undefined} onClick={() => setOpen(false)}>
                  {l.label}
                </Link>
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
          <LanguageSwitch locale={locale} variant="wide" className={styles.panelLang} />
        </nav>
      </div>
    </>
  )
}
