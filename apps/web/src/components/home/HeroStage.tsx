'use client'

import { useEffect, useRef, type ReactNode } from 'react'

import { getOpenStatus } from '@/components/hours/hours'
import { useNow } from '@/components/hours/useNow'
import type { OpeningDay } from '@/lib/types'
import styles from './Hero.module.css'

/** How far (artwork units) the pointer reaches the plants, and how far they lean (degrees). */
const REACH = 240
const MAX_LEAN = 13

type Plant = { el: SVGGElement; x: number; y: number; angle: number; vel: number; target: number }

/**
 * The stage at the foot of the hero. The artwork (Shopfront, server-rendered) is passed in as
 * children; this adds the life that needs the client:
 * - lights: the windows are lit while the shop is open right now (clock known only on the client);
 * - the plants lean away from the pointer and rustle when brushed or tapped (spring, rAF, idle-stopping);
 * - the door swings in on hover (or tap), sending its little sign swinging;
 * - the goods in the window wobble, the rolling pin spins, the sparrow hops when poked;
 * - ambient loops pause while the hero is off-screen.
 * With reduced motion: no pointer physics; states still toggle, without animation.
 */
export function HeroStage({ hours, children }: { hours: OpeningDay[]; children: ReactNode }) {
  const now = useNow()
  const status = now ? getOpenStatus(hours, now) : null
  const lights = status ? (status.state === 'closed' ? 'off' : 'on') : undefined

  const stageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const stage = stageRef.current
    const svg = stage?.querySelector('svg')
    const hero = stage?.closest('section')
    if (!stage || !svg || !hero) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const cleanups: (() => void)[] = []
    const on = (target: EventTarget, type: string, fn: (e: PointerEvent) => void) => {
      const handler = fn as EventListener
      target.addEventListener(type, handler, { passive: true })
      cleanups.push(() => target.removeEventListener(type, handler))
    }

    /* ----- one-shot pokes: wobble / spin / hop ----- */
    const poke = (el: Element) => {
      if (!(el instanceof SVGElement) || el.dataset.poked !== undefined) return
      el.dataset.poked = ''
      const done = () => {
        delete el.dataset.poked
        window.clearTimeout(timer)
        el.removeEventListener('animationend', onEnd)
      }
      const onEnd = (e: Event) => {
        // the sign's spin is on a child; the sparrow's idle loop never ends — any one-shot end will do
        if ((e as AnimationEvent).animationName.match(/wobble|spin|hop/)) done()
      }
      el.addEventListener('animationend', onEnd)
      const timer = window.setTimeout(done, reduced ? 300 : 1600)
    }
    stage.querySelectorAll('[data-poke]').forEach((el) => {
      on(el, 'pointerenter', (e) => {
        if (e.pointerType === 'mouse') poke(el)
      })
      on(el, 'pointerdown', () => poke(el))
    })

    /* ----- door ----- */
    const door = stage.querySelector('[data-door]')
    let doorTimer = 0
    const setDoor = (open: boolean) => {
      window.clearTimeout(doorTimer)
      if ((stage.dataset.door === 'open') === open) return
      stage.dataset.door = open ? 'open' : 'closed'
    }
    if (door) {
      on(door, 'pointerenter', (e) => {
        if (e.pointerType === 'mouse') setDoor(true)
      })
      on(door, 'pointerleave', (e) => {
        if (e.pointerType === 'mouse') setDoor(false)
      })
      // touch and pen: a tap toggles; it closes again on its own after a while
      on(door, 'click', (e) => {
        // (older Safari fires a plain MouseEvent here: fall back to "can this device hover?")
        const mouse = e.pointerType ? e.pointerType === 'mouse' : window.matchMedia('(hover: hover)').matches
        if (mouse) return
        const open = stage.dataset.door !== 'open'
        setDoor(open)
        if (open) doorTimer = window.setTimeout(() => setDoor(false), 4500)
      })
      cleanups.push(() => window.clearTimeout(doorTimer))
    }

    /* ----- pause ambient loops off-screen ----- */
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) delete stage.dataset.paused
      else stage.dataset.paused = ''
    })
    io.observe(hero)
    cleanups.push(() => io.disconnect())

    /* ----- plants: lean away from the pointer, rustle when brushed ----- */
    if (!reduced) {
      const plants: Plant[] = Array.from(stage.querySelectorAll<SVGGElement>('[data-bend]')).map((el) => ({
        el,
        x: Number(el.dataset.x),
        y: Number(el.dataset.y),
        angle: 0,
        vel: 0,
        target: 0,
      }))
      const byId = new Map(plants.map((p) => [p.el.dataset.bend, p]))
      let pointer: { x: number; y: number } | null = null
      let last = { x: 0, y: 0, t: 0 }
      let frame = 0
      let prevT = 0

      const toArt = (e: PointerEvent) => {
        const m = svg.getScreenCTM()
        if (!m) return null
        const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
        return { x: p.x, y: p.y }
      }

      const tick = (t: number) => {
        const dt = Math.min(3, prevT ? (t - prevT) / 16.67 : 1)
        prevT = t
        let moving = false
        for (const p of plants) {
          p.target = 0
          if (pointer) {
            const dx = p.x - pointer.x
            const dy = (p.y - 90 - pointer.y) * 0.6
            const d = Math.hypot(dx, dy)
            if (d < REACH) {
              const f = 1 - d / REACH
              p.target = Math.sign(dx || 1) * MAX_LEAN * f * f * (2 - f)
            }
          }
          // a soft, slightly under-damped spring
          for (let i = 0; i < dt; i++) {
            p.vel = (p.vel + (p.target - p.angle) * 0.055) * 0.88
            p.angle += p.vel
          }
          p.el.style.transform = `rotate(${p.angle.toFixed(2)}deg)`
          if (Math.abs(p.vel) > 0.01 || Math.abs(p.target - p.angle) > 0.02) moving = true
        }
        frame = moving ? requestAnimationFrame(tick) : 0
        if (!frame) prevT = 0
      }
      const kick = () => {
        if (!frame) frame = requestAnimationFrame(tick)
      }

      // brushing: a quick pass through a plant flicks it in the direction of travel
      const brush = (pt: { x: number; y: number }, vx: number) => {
        for (const p of plants) {
          const d = Math.hypot(p.x - pt.x, (p.y - 90 - pt.y) * 0.6)
          if (d < REACH * 0.7) p.vel += Math.max(-2.2, Math.min(2.2, vx * 0.05)) * (1 - d / (REACH * 0.7))
        }
      }

      on(hero, 'pointermove', (e) => {
        // touch moves only count while the finger is down (and the page is not scrolling)
        if (e.pointerType !== 'mouse' && !e.buttons) return
        const pt = toArt(e)
        if (!pt) return
        const now = e.timeStamp
        if (pointer && now - last.t < 80 && now > last.t) {
          brush(pt, ((pt.x - last.x) / (now - last.t)) * 16.67)
        }
        last = { x: pt.x, y: pt.y, t: now }
        pointer = pt
        kick()
      })
      const release = () => {
        pointer = null
        kick()
      }
      on(hero, 'pointerleave', release)
      on(hero, 'pointercancel', release)
      on(hero, 'pointerup', (e) => {
        if (e.pointerType !== 'mouse') release()
      })

      // a tap in a planter shakes its plants
      stage.querySelectorAll<SVGElement>('[data-rustle]').forEach((hit) => {
        on(hit, 'pointerdown', (e) => {
          const pt = toArt(e)
          for (const id of [hit.dataset.rustle, hit.dataset.rustle2]) {
            const p = id && byId.get(id)
            if (p) p.vel += (pt && pt.x > p.x ? -1 : 1) * (2.4 + Math.random())
          }
          kick()
        })
      })

      cleanups.push(() => {
        if (frame) cancelAnimationFrame(frame)
      })
    }

    return () => cleanups.forEach((fn) => fn())
  }, [])

  return (
    <div className={styles.stageArea} aria-hidden>
      <div ref={stageRef} className={styles.stage} data-lights={lights}>
        {children}
      </div>
    </div>
  )
}
