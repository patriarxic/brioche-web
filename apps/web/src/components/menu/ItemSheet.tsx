'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'

import { CloseIcon } from '@/components/icons'
import { getDictionary } from '@/i18n/dictionaries'
import { formatPrice, langFor } from '@/i18n/format'
import type { DeliveryLink, Locale, MenuItem, OptionChoice } from '@/lib/types'
import styles from './ItemSheet.module.css'
import { displayPrice } from './model'

type Props = {
  item: MenuItem | null
  category?: string
  locale: Locale
  deliveryLinks: DeliveryLink[]
  onClose: () => void
}

function choiceEffect(c: OptionChoice, locale: Locale): string | null {
  if (typeof c.price !== 'number') return null
  if (c.priceMode === 'add') return `+${formatPrice(c.price, locale)}`
  return formatPrice(c.price, locale)
}

/**
 * Item detail with its option groups and their price effects. Purely informational (no cart).
 * Native <dialog> + showModal(): focus is trapped, Esc closes, the page behind is inert.
 * Bottom sheet on phones, centred dialog from tablet up.
 */
export function ItemSheet({ item, category, locale, deliveryLinks, onClose }: Props) {
  const t = getDictionary(locale)
  const ref = useRef<HTMLDialogElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  // Keep showing the last item while the closing animation runs.
  const [shown, setShown] = useState<{ item: MenuItem; category?: string } | null>(null)
  if (item && shown?.item !== item) setShown({ item, category })

  useEffect(() => {
    const dialog = ref.current
    if (!dialog || !item) return
    returnFocus.current = document.activeElement as HTMLElement | null
    if (!dialog.open) dialog.showModal()
    dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus()
  }, [item])

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    const handleClose = () => {
      onClose()
      returnFocus.current?.focus({ preventScroll: true })
    }
    // Click on the backdrop (the dialog element itself, outside the panel) closes.
    const handleClick = (e: globalThis.MouseEvent) => {
      if (e.target === dialog) dialog.close()
    }
    dialog.addEventListener('close', handleClose)
    dialog.addEventListener('click', handleClick)
    return () => {
      dialog.removeEventListener('close', handleClose)
      dialog.removeEventListener('click', handleClick)
    }
  }, [onClose])

  const current = shown?.item
  const price = current ? displayPrice(current) : null

  return (
    <dialog ref={ref} className={styles.dialog} aria-labelledby="item-sheet-title">
      {current && price && (
        <div className={styles.panel}>
          <span className={styles.handle} aria-hidden />
          <header className={styles.head}>
            <div className={styles.headText}>
              {shown?.category && <p className={styles.category} lang={langFor(shown.category, locale)}>
                  {shown.category}
                </p>}
              <h2 id="item-sheet-title" className={styles.title} lang={langFor(current.name, locale)}>
                {current.name}
              </h2>
              {current.description && <p className={styles.desc}>{current.description}</p>}
            </div>
            <button
              type="button"
              className={styles.close}
              onClick={() => ref.current?.close()}
              data-autofocus
            >
              <CloseIcon width={22} height={22} />
              <span className="visually-hidden">{t.menu.close}</span>
            </button>
          </header>

          <div className={styles.body}>
            {current.image && (
              <Image
                src={current.image.url}
                alt={current.image.alt}
                width={current.image.width}
                height={current.image.height}
                sizes="(min-width: 40rem) 32rem, 100vw"
                className={styles.image}
              />
            )}

            <p className={`tabular ${styles.price}`}>
              {price.from && <span className={styles.from}>{t.menu.from}</span>}
              {formatPrice(price.price, locale)}
            </p>

            {current.optionGroups.map((g) => {
              const priced = g.choices.some((c) => typeof c.price === 'number')
              return (
                <section key={g.id} className={styles.group} aria-labelledby={`${g.id}-label`}>
                  <h3 id={`${g.id}-label`} className={styles.groupLabel} lang={langFor(g.label, locale)}>
                    {g.label}
                  </h3>
                  {priced ? (
                    <ul role="list" className={styles.rows}>
                      {g.choices.map((c, i) => {
                        const effect = choiceEffect(c, locale)
                        return (
                          <li key={i}>
                            <span>{c.label}</span>
                            <span className={`tabular ${c.priceMode === 'add' ? styles.add : styles.abs}`}>
                              {effect ?? <span className={styles.included}>{t.menu.included}</span>}
                            </span>
                          </li>
                        )
                      })}
                    </ul>
                  ) : (
                    <ul role="list" className={styles.chips}>
                      {g.choices.map((c, i) => (
                        <li key={i}>{c.label}</li>
                      ))}
                    </ul>
                  )}
                </section>
              )
            })}
          </div>

          <footer className={styles.foot}>
            <p>{t.menu.sheetNote}</p>
            {deliveryLinks.length > 0 && (
              <ul role="list" className={styles.delivery} aria-label={t.menu.orderCta}>
                {deliveryLinks.map((d) => (
                  <li key={d.url}>
                    <a href={d.url} target="_blank" rel="noopener noreferrer">
                      {d.name}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </footer>
        </div>
      )}
    </dialog>
  )
}
