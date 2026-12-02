/*
 * Pointer response for <PatternField interactive>. Framework-free so it can be exercised in a plain
 * page. It never touches the pattern's markup except two things per shape: the element's
 * `transform` (nudge / tilt / scale about the shape's own centre) and the `--e` custom property
 * (0..1, how far the shape has drifted to its highlight tone; see Pattern.module.css).
 *
 *  - One passive pointer listener on the pattern's parent (the pattern itself is pointer-events: none).
 *  - Work is rAF-throttled, and only shapes whose bbox is within the radius are tested in detail
 *    (a linear scan with a bbox reject over <= ~100 shapes; a grid would not pay for itself).
 *  - Per-shape springs (so shapes lift and settle back like cut paper). The loop stops as soon as
 *    every shape sits on its target, and restarts on the next pointer event.
 *  - Touch: a short-lived ripple at the touch point, from passive touchstart/touchmove; no scroll blocking.
 *  - Idle when the pattern is off-screen or the tab is hidden. prefers-reduced-motion: no movement,
 *    the tone change stays but is applied instantly.
 */
import { MOTIF_EXTENT, MOTIF_HIT } from './hit.generated'

export type FieldOptions = {
  /** Radius of the response, in CSS px. */
  radius: number
  /** 0 turns the tone change off; scales it otherwise. */
  enhance: number
  /** 0 turns the movement off; scales push / tilt / lift otherwise. */
  distort: number
  /** Ripple on touch devices. */
  ripple: boolean
}

type Item = {
  el: SVGUseElement
  x: number
  y: number
  hw: number
  hh: number
  poly: number[]
  /** current value, velocity and target for tx, ty (px), rotation (deg), scale (1 = rest) */
  s: V4
  v: V4
  t: V4
  e: number
  et: number
  live: boolean
}

type V4 = [number, number, number, number]
const restV = (): V4 => [0, 0, 0, 1]
const STIFFNESS = 150
const DAMPING = 2 * Math.sqrt(STIFFNESS) * 0.72 // slightly under-damped: a small lift-and-settle

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n))
const smooth = (s: number) => s * s * (3 - 2 * s)

/** Distance from (px, py) to the shape (0 when inside), Infinity when its bbox is farther than `max`. */
function distance(it: Item, px: number, py: number, max: number) {
  const bx = Math.max(Math.abs(px - it.x) - it.hw, 0)
  const by = Math.max(Math.abs(py - it.y) - it.hh, 0)
  if (bx * bx + by * by >= max * max) return Infinity
  const p = it.poly
  let inside = false
  let best = Infinity
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    const ax = p[j]
    const ay = p[j + 1]
    const cx = p[i]
    const cy = p[i + 1]
    if (ay > py !== cy > py && px < ((cx - ax) * (py - ay)) / (cy - ay) + ax) inside = !inside
    const dx = cx - ax
    const dy = cy - ay
    const len = dx * dx + dy * dy
    const k = len ? clamp(((px - ax) * dx + (py - ay) * dy) / len, 0, 1) : 0
    const ex = ax + k * dx - px
    const ey = ay + k * dy - py
    const d2 = ex * ex + ey * ey
    if (d2 < best) best = d2
  }
  return inside ? 0 : Math.sqrt(best)
}

function cssNumber(style: CSSStyleDeclaration, name: string, fallback: number) {
  const raw = style.getPropertyValue(name).trim()
  const n = parseFloat(raw)
  return Number.isFinite(n) ? n : fallback
}

export function attachField(root: HTMLElement, opts: FieldOptions): () => void {
  const svg = root.querySelector('svg')
  const host = root.parentElement
  if (!svg || !host) return () => {}

  const vbWidth = svg.viewBox.baseVal.width
  const cs = getComputedStyle(root)
  // Tunable from CSS: --pt-radius (px), --pt-push (px), --pt-tilt (deg), --pt-lift (scale added)
  const radiusPx = cssNumber(cs, '--pt-radius', opts.radius)
  const PUSH = cssNumber(cs, '--pt-push', 9)
  const TILT = cssNumber(cs, '--pt-tilt', 1.6)
  const LIFT = cssNumber(cs, '--pt-lift', 0.014)

  const items: Item[] = []
  svg.querySelectorAll<SVGUseElement>('use').forEach((el) => {
    const m = /#bp-(\d+)(?:-(\d))?$/.exec(el.getAttribute('href') ?? '')
    const g = /translate\((-?[\d.]+)[ ,](-?[\d.]+)\)/.exec(el.parentElement?.getAttribute('transform') ?? '')
    if (!m || !g) return
    const motif = Number(m[1])
    const o = Number(m[2] ?? 0)
    const sx = o & 1 ? -1 : 1
    const sy = o & 2 ? -1 : 1
    const x = Number(g[1])
    const y = Number(g[2])
    const hit = MOTIF_HIT[motif]
    const poly: number[] = []
    for (let i = 0; i < hit.length; i += 2) poly.push(x + sx * hit[i], y + sy * hit[i + 1])
    items.push({
      el,
      x,
      y,
      hw: MOTIF_EXTENT[motif][0] / 2,
      hh: MOTIF_EXTENT[motif][1] / 2,
      poly,
      s: restV(),
      v: [0, 0, 0, 0],
      t: restV(),
      e: 0,
      et: 0,
      live: false,
    })
  })
  if (!items.length) return () => {}

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  let reduced = motionQuery.matches
  let visible = true
  let ptr: { x: number; y: number } | null = null // client px
  let dirty = false
  let raf = 0
  let last = 0
  let scale = 1 // svg px per unit
  let ripples: { x: number; y: number; t0: number }[] = [] // x, y in units

  const setLoop = (on: boolean) => {
    root.dataset.patternLoop = on ? 'on' : 'idle'
  }
  setLoop(false)

  const write = (it: Item) => {
    const k = 1 / scale
    const [tx, ty, r, sc] = it.s
    const moved = Math.abs(tx) + Math.abs(ty) + Math.abs(r) > 1e-3 || Math.abs(sc - 1) > 1e-5
    it.el.style.transform = moved
      ? `translate(${(tx * k).toFixed(2)}px,${(ty * k).toFixed(2)}px) rotate(${r.toFixed(3)}deg) scale(${sc.toFixed(4)})`
      : ''
    if (it.e > 0.002) it.el.style.setProperty('--e', it.e.toFixed(3))
    else it.el.style.removeProperty('--e')
  }

  const rest = (it: Item) => {
    it.s = restV()
    it.v = [0, 0, 0, 0]
    it.t = restV()
    it.e = 0
    it.et = 0
    it.live = false
    it.el.style.transform = ''
    it.el.style.removeProperty('--e')
  }
  const resetAll = () => {
    ripples = []
    for (const it of items) if (it.live) rest(it)
  }

  /** Recompute every shape's target from the pointer and live ripples. */
  const retarget = (now: number, rect: DOMRect) => {
    const u = 1 / scale
    const R = radiusPx * u
    const p = ptr ? { x: (ptr.x - rect.left) * u, y: (ptr.y - rect.top) * u } : null
    ripples = ripples.filter((r) => now - r.t0 < 1000)
    for (const it of items) {
      let w = 0
      let vx = 0
      let vy = 0
      if (p) {
        const d = distance(it, p.x, p.y, R)
        if (d < R) {
          w = smooth(1 - d / R)
          vx = (it.x - p.x) / (R * 0.6)
          vy = (it.y - p.y) / (R * 0.6)
        }
      }
      for (const rp of ripples) {
        const age = (now - rp.t0) / 1000
        const d = distance(it, rp.x, rp.y, R * 1.8)
        if (d === Infinity) continue
        const ring = R * 1.25 * (1 - (1 - age) * (1 - age))
        const rw = (1 - age) * (1 - age) * Math.exp(-(((d - ring) / (R * 0.4)) ** 2))
        if (rw > w) {
          w = rw
          vx = (it.x - rp.x) / (R * 0.8)
          vy = (it.y - rp.y) / (R * 0.8)
        }
      }
      const mag = Math.hypot(vx, vy)
      if (mag > 1) {
        vx /= mag
        vy /= mag
      }
      const dz = reduced ? 0 : opts.distort
      it.et = w * opts.enhance
      it.t[0] = vx * w * PUSH * dz
      it.t[1] = vy * w * PUSH * dz
      it.t[2] = clamp(vx, -1, 1) * w * TILT * dz
      it.t[3] = 1 + w * LIFT * dz
      if (w > 0 || it.live) it.live = true
    }
  }

  const frame = (now: number) => {
    raf = 0
    if (!visible || document.hidden) {
      resetAll()
      setLoop(false)
      return
    }
    const dt = clamp((now - (last || now - 16)) / 1000, 0.001, 0.034)
    last = now
    const rect = svg.getBoundingClientRect()
    scale = rect.width / vbWidth || 1
    if (dirty || ripples.length) {
      retarget(now, rect)
      dirty = false
    }

    let unsettled = ripples.length > 0
    for (const it of items) {
      if (!it.live) continue
      if (reduced) {
        it.e = it.et
        write(it)
        if (it.et === 0) it.live = false
        continue
      }
      // tone: exponential approach, quicker in than out
      const rate = it.et > it.e ? 10 : 4
      it.e += (it.et - it.e) * (1 - Math.exp(-rate * dt))
      let still = Math.abs(it.et - it.e) < 0.003
      if (still) it.e = it.et
      // movement: damped springs
      for (let c = 0; c < 4; c++) {
        const a = STIFFNESS * (it.t[c] - it.s[c]) - DAMPING * it.v[c]
        it.v[c] += a * dt
        it.s[c] += it.v[c] * dt
        const eps = c === 0 || c === 1 ? 0.03 : c === 2 ? 0.006 : 0.0002
        if (Math.abs(it.t[c] - it.s[c]) > eps || Math.abs(it.v[c]) > eps * 8) still = false
      }
      if (still) {
        it.s = [it.t[0], it.t[1], it.t[2], it.t[3]]
        it.v = [0, 0, 0, 0]
        if (it.t[3] === 1 && it.et === 0 && it.t[0] === 0 && it.t[1] === 0) {
          rest(it)
          continue
        }
      } else unsettled = true
      write(it)
    }
    if (unsettled || dirty) {
      raf = requestAnimationFrame(frame)
    } else {
      last = 0
      setLoop(false)
    }
  }
  const wake = () => {
    if (raf || !visible) return
    setLoop(true)
    raf = requestAnimationFrame(frame)
  }

  // ---- listeners (all passive)
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return
    ptr = { x: e.clientX, y: e.clientY }
    dirty = true
    wake()
  }
  const onLeave = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return
    ptr = null
    dirty = true
    wake()
  }
  let lastTouch = 0
  const onTouch = (e: TouchEvent) => {
    if (!opts.ripple || reduced) return
    const now = performance.now()
    if (e.type === 'touchmove' && now - lastTouch < 180) return
    const t = e.touches[0]
    if (!t) return
    lastTouch = now
    const rect = svg.getBoundingClientRect()
    scale = rect.width / vbWidth || 1
    ripples.push({ x: (t.clientX - rect.left) / scale, y: (t.clientY - rect.top) / scale, t0: now })
    if (ripples.length > 4) ripples.shift()
    wake()
  }
  const passive = { passive: true } as const
  host.addEventListener('pointermove', onMove, passive)
  host.addEventListener('pointerleave', onLeave, passive)
  host.addEventListener('touchstart', onTouch, passive)
  host.addEventListener('touchmove', onTouch, passive)

  const io = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting
    if (!visible) {
      if (raf) cancelAnimationFrame(raf)
      raf = 0
      resetAll()
      setLoop(false)
    }
  })
  io.observe(root)

  const onVisibility = () => {
    if (document.hidden) {
      if (raf) cancelAnimationFrame(raf)
      raf = 0
      resetAll()
      setLoop(false)
    }
  }
  const onMotion = () => {
    reduced = motionQuery.matches
    resetAll()
  }
  document.addEventListener('visibilitychange', onVisibility)
  motionQuery.addEventListener('change', onMotion)

  return () => {
    host.removeEventListener('pointermove', onMove)
    host.removeEventListener('pointerleave', onLeave)
    host.removeEventListener('touchstart', onTouch)
    host.removeEventListener('touchmove', onTouch)
    document.removeEventListener('visibilitychange', onVisibility)
    motionQuery.removeEventListener('change', onMotion)
    io.disconnect()
    if (raf) cancelAnimationFrame(raf)
    resetAll()
    delete root.dataset.patternLoop
  }
}
