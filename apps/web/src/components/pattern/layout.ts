import { CLUSTER, CLUSTER_PLACEMENTS, FIELD_PLACEMENTS, MOTIF_SIZE, TILE } from './data.generated'

export type Flip = '' | 'x' | 'y' | 'xy'

export type Instance = {
  motif: number
  /** 1 = mirrored left-right, 2 = mirrored top-bottom, 3 = both (a half turn). */
  orient: number
  x: number
  y: number
}

/** FNV-1a + mulberry32: a few stable numbers from any seed, identical on server and client. */
export function seeded(seed: string | number) {
  let h = 2166136261
  for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  let a = h >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const FLIPS: Flip[] = ['', 'x', 'y', 'xy']

/** Offset (fractions of one period) and mirroring for a seed. No seed = the brand artwork as drawn. */
export function variation(seed: string | number | undefined, offset?: readonly [number, number], flip?: Flip) {
  let ox = 0
  let oy = 0
  let f: Flip = ''
  if (seed !== undefined) {
    const rnd = seeded(seed)
    ox = rnd()
    oy = rnd()
    f = FLIPS[Math.floor(rnd() * 4)]
  }
  if (offset) [ox, oy] = offset
  if (flip !== undefined) f = flip
  return { ox, oy, flip: f }
}

const mirror = (flip: Flip) => (flip.includes('x') ? 1 : 0) | (flip.includes('y') ? 2 : 0)

/**
 * The repeating field: every shape of the brand tile, in as many copies as it takes to cover
 * `w` x `h` units, offset into the tile and optionally mirrored, culled to what can be seen.
 */
export function fieldInstances(w: number, h: number, ox: number, oy: number, flip: Flip): Instance[] {
  const m = mirror(flip)
  const out: Instance[] = []
  const cols = Math.ceil(w / TILE.w) + 2
  const rows = Math.ceil(h / TILE.h) + 2
  for (const [motif, orient, px, py] of FIELD_PLACEMENTS) {
    const [mw, mh] = MOTIF_SIZE[motif]
    const bx = m & 1 ? TILE.w - px : px
    const by = m & 2 ? TILE.h - py : py
    for (let i = -2; i < cols; i++) {
      for (let j = -2; j < rows; j++) {
        const x = bx + (i - ox) * TILE.w
        const y = by + (j - oy) * TILE.h
        if (x + mw / 2 < 0 || x - mw / 2 > w || y + mh / 2 < 0 || y - mh / 2 > h) continue
        out.push({ motif, orient: orient ^ m, x: Math.round(x), y: Math.round(y) })
      }
    }
  }
  return out
}

/** The six-shape cluster (pattern-2), in its own units, optionally mirrored. */
export function clusterInstances(flip: Flip): Instance[] {
  const m = mirror(flip)
  return CLUSTER_PLACEMENTS.map(([motif, orient, x, y]) => ({
    motif,
    orient: orient ^ m,
    x: m & 1 ? CLUSTER.w - x : x,
    y: m & 2 ? CLUSTER.h - y : y,
  }))
}
