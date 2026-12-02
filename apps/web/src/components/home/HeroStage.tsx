'use client'

import { useEffect, useRef } from 'react'

import { getOpenStatus } from '@/components/hours/hours'
import { useNow } from '@/components/hours/useNow'
import type { OpeningDay } from '@/lib/types'
import styles from './Hero.module.css'

/** Glass panes of building.svg (viewBox 2000×840): the door and the two shop windows. */
const PANES = [
  { x: 560, y: 476, w: 206, h: 298 },
  { x: 888, y: 457, w: 279, h: 317 },
  { x: 1181, y: 457, w: 266, h: 317 },
]

/** Where the light rests, as a fraction of the stage: in front of the shop door. */
const REST_Y = 0.8

/**
 * The shopfront under its arch, at the foot of the hero. A warm light lives behind the line-art and
 * shows through it; it follows the pointer (or finger) and drifts with scroll. When the shop is
 * open right now, the windows are lit. Purely decorative: the hero text never depends on it.
 */
export function HeroStage({ hours }: { hours: OpeningDay[] }) {
  const now = useNow()
  const status = now ? getOpenStatus(hours, now) : null
  const lights = status ? (status.state === 'closed' ? 'off' : 'on') : undefined

  const stageRef = useRef<HTMLDivElement>(null)
  const lightRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const stage = stageRef.current
    const light = lightRef.current
    const hero = stage?.closest('section')
    if (!stage || !light || !hero) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    // Target and current offset of the light from its resting point, in px; plus scroll warmth.
    const target = { x: 0, y: 0 }
    const pos = { x: 0, y: 0 }
    let scrollShift = 0
    let frame = 0
    let releaseTimer = 0

    const tick = () => {
      frame = 0
      pos.x += (target.x - pos.x) * 0.075
      pos.y += (target.y + scrollShift - pos.y) * 0.075
      light.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0)`
      if (Math.abs(target.x - pos.x) > 0.5 || Math.abs(target.y + scrollShift - pos.y) > 0.5) {
        frame = requestAnimationFrame(tick)
      }
    }
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }

    const aim = (clientX: number, clientY: number) => {
      const r = stage.getBoundingClientRect()
      const cx = r.left + r.width / 2
      const cy = r.top + r.height * REST_Y
      // Visible width of the stage (it is wider than the viewport on phones).
      const half = Math.min(r.width, window.innerWidth) * 0.42
      target.x = Math.max(-half, Math.min(half, clientX - cx))
      target.y = Math.max(-r.height * 0.55, Math.min(r.height * 0.12, (clientY - cy) * 0.6))
      kick()
    }

    const onMove = (e: PointerEvent) => {
      window.clearTimeout(releaseTimer)
      aim(e.clientX, e.clientY)
    }
    // A finger lifted (or the mouse leaving): drift home after a moment.
    const onRelease = () => {
      window.clearTimeout(releaseTimer)
      releaseTimer = window.setTimeout(() => {
        target.x = 0
        target.y = 0
        kick()
      }, 1600)
    }

    // Scrolling the hero away draws the light up into the arch, like the oven door opening.
    const onScroll = () => {
      const h = hero.offsetHeight || 1
      const p = Math.min(1, Math.max(0, window.scrollY / h))
      scrollShift = -p * stage.offsetHeight * 0.45
      kick()
    }

    hero.addEventListener('pointermove', onMove, { passive: true })
    hero.addEventListener('pointerdown', onMove, { passive: true })
    hero.addEventListener('pointerleave', onRelease, { passive: true })
    hero.addEventListener('pointerup', onRelease, { passive: true })
    hero.addEventListener('pointercancel', onRelease, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()

    return () => {
      hero.removeEventListener('pointermove', onMove)
      hero.removeEventListener('pointerdown', onMove)
      hero.removeEventListener('pointerleave', onRelease)
      hero.removeEventListener('pointerup', onRelease)
      hero.removeEventListener('pointercancel', onRelease)
      window.removeEventListener('scroll', onScroll)
      window.clearTimeout(releaseTimer)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div className={styles.stageArea} aria-hidden>
      <div ref={stageRef} className={styles.stage} data-lights={lights}>
        <div className={styles.lightClip}>
          <div ref={lightRef} className={styles.light}>
            <div className={styles.lightCore} />
          </div>
        </div>
        <svg
          className={styles.panes}
          viewBox="0 0 2000 840"
          preserveAspectRatio="none"
          focusable="false"
        >
          <defs>
            {/* lamplight inside the shop: bright near the top, deepening towards the floor and frames */}
            <radialGradient id="hero-pane" cx="0.5" cy="0.3" r="0.85">
              <stop offset="0" stopColor="#ffdc93" />
              <stop offset="0.45" stopColor="#f2bd5c" />
              <stop offset="1" stopColor="#b8842a" />
            </radialGradient>
          </defs>
          {PANES.map((p, i) => (
            <rect
              key={i}
              className={styles.pane}
              x={p.x}
              y={p.y}
              width={p.w}
              height={p.h}
              fill="url(#hero-pane)"
            />
          ))}
        </svg>
        <div className={`building ${styles.building}`} />
      </div>
    </div>
  )
}
