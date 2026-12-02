'use client'

import { useEffect, useId, useRef, useState, type ReactNode } from 'react'

import { CloseIcon, MenuIcon } from '@/components/icons'
import styles from './SiteHeader.module.css'

/**
 * The only interactive part of the header: the burger button and the open/close state of the
 * panel. The panel's content (links, delivery links, language switch) is server-rendered and
 * passed in. Links inside are real page loads, so no "close on navigation" logic is needed.
 */
export function MobileMenu({
  openLabel,
  closeLabel,
  children,
}: {
  openLabel: string
  closeLabel: string
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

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

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={styles.burger}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? <CloseIcon width={24} height={24} /> : <MenuIcon width={24} height={24} />}
        <span className="visually-hidden">{open ? closeLabel : openLabel}</span>
      </button>

      <div ref={panelRef} id={panelId} className={styles.panel} data-open={open} hidden={!open}>
        {children}
      </div>
    </>
  )
}
