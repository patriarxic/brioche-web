// Decomposes the brand pattern SVGs into reusable motifs and writes the data modules that
// apps/web/src/components/pattern/ renders from.   Run: pnpm --filter @brioche/brand pattern
//
// What this finds (see also the grammar note at the top of components/pattern/Pattern.tsx):
//   pattern-1.svg is one compound path of 29 sub-paths. 11 of them are slivers of shapes that the
//   artboard cut at its edge (the tile is periodic: 16667 x 8333, top/bottom cuts 8333 apart).
//   Stitching those slivers back together gives 18 whole shapes — and those are only SIX hand-drawn
//   motifs, each used three times: as drawn, flipped vertically, and rotated 180 degrees.
//   pattern-2.svg is an un-clipped cluster of six separate shapes (no repeats).
//
// Output: data.generated.ts (path data + placements, server only) and hit.generated.ts (coarse
// outline polygons used by the pointer response, shipped to the client).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const assets = resolve(here, '../assets')
const outDir = resolve(here, '../../../apps/web/src/components/pattern')

// ---------------------------------------------------------------- parsing

/** Parses the compound path (only M m c l z occur in these exports) into closed sub-paths of segments. */
function parse(file) {
  const svg = readFileSync(resolve(assets, file), 'utf8')
  const d = svg.match(/ d="([^"]*)"/)[1]
  const toks = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g)
  const subs = []
  let i = 0
  let cmd
  let x = 0
  let y = 0
  let sx = 0
  let sy = 0
  let cur
  const num = () => parseFloat(toks[i++])
  while (i < toks.length) {
    if (/[a-zA-Z]/.test(toks[i])) cmd = toks[i++]
    if (cmd === 'M' || cmd === 'm') {
      const nx = num()
      const ny = num()
      x = cmd === 'M' ? nx : x + nx
      y = cmd === 'M' ? ny : y + ny
      sx = x
      sy = y
      cur = []
      subs.push(cur)
      cmd = cmd === 'M' ? 'L' : 'l'
    } else if (cmd === 'c') {
      const a = [num(), num(), num(), num(), num(), num()]
      cur.push({ t: 'C', p: [[x, y], [x + a[0], y + a[1]], [x + a[2], y + a[3]], [x + a[4], y + a[5]]] })
      x += a[4]
      y += a[5]
    } else if (cmd === 'l') {
      const a = [num(), num()]
      cur.push({ t: 'L', p: [[x, y], [x + a[0], y + a[1]]] })
      x += a[0]
      y += a[1]
    } else if (cmd === 'z' || cmd === 'Z') {
      if (Math.hypot(x - sx, y - sy) > 0.01) cur.push({ t: 'L', p: [[x, y], [sx, sy]] })
      x = sx
      y = sy
    } else throw new Error(`unexpected path command ${cmd}`)
  }
  return subs
}

const bez = (p, t, a) => {
  const u = 1 - t
  return u * u * u * p[0][a] + 3 * u * u * t * p[1][a] + 3 * u * t * t * p[2][a] + t * t * t * p[3][a]
}

/** Dense polyline of a closed loop. */
function flatten(loop, per = 12) {
  const pts = []
  for (const g of loop) {
    if (g.t === 'L') pts.push(g.p[0])
    else for (let k = 0; k < per; k++) pts.push([bez(g.p, k / per, 0), bez(g.p, k / per, 1)])
  }
  return pts
}

function bounds(loop) {
  const pts = flatten(loop, 24)
  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  const b = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
  return { b, cx: (b[0] + b[2]) / 2, cy: (b[1] + b[3]) / 2, w: b[2] - b[0], h: b[3] - b[1] }
}

// ---------------------------------------------------------------- stitching the artboard cuts (pattern-1)

const XL = 0
const XR = 16666.7
const YT = 3.9
const YB = 8337.2
const PX = XR - XL
const PY = YB - YT
const TOL = 2.5
const near = (v, e) => Math.abs(v - e) < TOL

function stitch(subs) {
  const frags = subs.map((segs, k) => {
    const cuts = []
    segs.forEach((g, i) => {
      for (const [axis, v, side] of [[0, XL, 'L'], [0, XR, 'R'], [1, YT, 'T'], [1, YB, 'B']]) {
        if (g.t === 'L' && g.p.every((q) => near(q[axis], v))) cuts.push({ i, side, a: g.p[0], b: g.p[1] })
      }
    })
    return { k, segs, cuts }
  })
  const opposite = { R: 'L', L: 'R', B: 'T', T: 'B' }
  const shift = { R: [PX, 0], L: [-PX, 0], B: [0, PY], T: [0, -PY] }
  const edges = []
  for (const f of frags) {
    for (const c of f.cuts) {
      for (const g of frags) {
        for (const d of g.cuts) {
          if (d.side !== opposite[c.side]) continue
          const ax = c.side === 'R' || c.side === 'L' ? 1 : 0
          if (Math.abs(c.a[ax] - d.b[ax]) < 4 && Math.abs(c.b[ax] - d.a[ax]) < 4) edges.push([f.k, g.k, c.side])
        }
      }
    }
  }
  const offset = new Map()
  const clusters = []
  for (const f of frags) {
    if (offset.has(f.k)) continue
    const cl = [f.k]
    offset.set(f.k, [0, 0])
    for (let q = 0; q < cl.length; q++) {
      for (const [a, b, side] of edges) {
        if (a !== cl[q] || offset.has(b)) continue
        const o = offset.get(a)
        offset.set(b, [o[0] + shift[side][0], o[1] + shift[side][1]])
        cl.push(b)
      }
    }
    clusters.push(cl)
  }

  const chainsOf = (f) => {
    if (!f.cuts.length) return [f.segs.slice()]
    const cutAt = new Set(f.cuts.map((c) => c.i))
    const first = [...cutAt][0]
    const n = f.segs.length
    const chains = []
    let cur = null
    for (let j = 1; j <= n; j++) {
      const i = (first + j) % n
      if (cutAt.has(i)) {
        if (cur) chains.push(cur)
        cur = null
      } else (cur ??= []).push(f.segs[i])
    }
    if (cur) chains.push(cur)
    return chains
  }
  const move = (g, o) => ({ t: g.t, p: g.p.map(([x, y]) => [x + o[0], y + o[1]]) })

  return clusters.map((cl) => {
    const chains = cl.flatMap((k) => chainsOf(frags[k]).map((ch) => ch.map((g) => move(g, offset.get(k)))))
    const first = (ch) => ch[0].p[0]
    const last = (ch) => ch[ch.length - 1].p[ch[ch.length - 1].p.length - 1]
    const used = new Set()
    const loop = []
    let cur = 0
    while (!used.has(cur)) {
      used.add(cur)
      loop.push(...chains[cur])
      const e = last(chains[cur])
      let best = 0
      let bd = Infinity
      chains.forEach((c, j) => {
        const d = Math.hypot(first(c)[0] - e[0], first(c)[1] - e[1])
        if (d < bd) {
          bd = d
          best = j
        }
      })
      if (bd > 6) throw new Error(`stitch gap ${bd} in cluster ${cl}`)
      if (bd > 0.01 && !used.has(best)) loop.push({ t: 'L', p: [e, first(chains[best])] })
      cur = best
    }
    if (used.size !== chains.length) throw new Error(`cluster ${cl} did not close into one loop`)
    return loop
  })
}

// ---------------------------------------------------------------- grouping into motifs

const GRID = 80
function mask(loop, bb) {
  const P = flatten(loop)
  const m = new Uint8Array(GRID * GRID)
  for (let r = 0; r < GRID; r++) {
    for (let c = 0; c < GRID; c++) {
      const x = bb.b[0] + ((c + 0.5) / GRID) * bb.w
      const y = bb.b[1] + ((r + 0.5) / GRID) * bb.h
      let inside = false
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        const [xi, yi] = P[i]
        const [xj, yj] = P[j]
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
      }
      m[r * GRID + c] = inside ? 1 : 0
    }
  }
  return m
}

/** orientation bits: 1 = mirrored left-right, 2 = mirrored top-bottom (3 = rotated 180 degrees). */
function groupMotifs(loops) {
  const items = loops.map((loop) => {
    const bb = bounds(loop)
    return { loop, bb, mask: mask(loop, bb) }
  })
  const motifs = []
  for (const it of items) {
    let hit = null
    for (const m of motifs) {
      if (Math.abs(m.bb.w - it.bb.w) > 6 || Math.abs(m.bb.h - it.bb.h) > 6) continue
      for (const o of [0, 1, 2, 3]) {
        let inter = 0
        let uni = 0
        for (let r = 0; r < GRID; r++) {
          for (let c = 0; c < GRID; c++) {
            const a = m.mask[r * GRID + c]
            const b = it.mask[(o & 2 ? GRID - 1 - r : r) * GRID + (o & 1 ? GRID - 1 - c : c)]
            inter += a & b
            uni += a | b
          }
        }
        if (inter / uni > 0.97) hit = { m, o }
      }
      if (hit) break
    }
    if (hit) {
      hit.m.uses.push({ bb: it.bb, o: hit.o })
    } else {
      motifs.push({ ...it, uses: [{ bb: it.bb, o: 0 }] })
    }
  }
  return motifs
}

// ---------------------------------------------------------------- emitting

const r = Math.round
function fmt(nums) {
  let s = ''
  for (const n of nums) s += (s && n >= 0 ? ' ' : '') + n
  return s
}

/** Compact relative path data around the shape's bbox centre, integer units, drift-free. */
function pathData(loop, cx, cy) {
  const q = ([x, y]) => [r(x - cx), r(y - cy)]
  let [px, py] = q(loop[0].p[0])
  let d = `M${fmt([px, py])}`
  let prev = ''
  for (const g of loop) {
    const pts = g.p.slice(1).map(q)
    if (g.t === 'L' && pts[0][0] === px && pts[0][1] === py) continue
    const cmd = g.t === 'C' ? 'c' : 'l'
    const nums = []
    for (const [x, y] of pts) nums.push(x - px, y - py)
    d += (cmd === prev ? ' ' : cmd) + fmt(nums)
    prev = cmd
    ;[px, py] = pts[pts.length - 1]
  }
  return d + 'z'
}

/** Coarse outline (even arclength steps, about 300 units apart) for hit-testing on the client. */
function hitPolygon(loop, cx, cy) {
  const P = flatten(loop, 16)
  const len = []
  let total = 0
  for (let i = 0; i < P.length; i++) {
    const [a, b] = [P[i], P[(i + 1) % P.length]]
    len.push(Math.hypot(b[0] - a[0], b[1] - a[1]))
    total += len[i]
  }
  const n = Math.max(20, Math.round(total / 300))
  const out = []
  let acc = 0
  let i = 0
  for (let k = 0; k < n; k++) {
    const at = (k / n) * total
    while (acc + len[i] < at) acc += len[i++]
    const t = (at - acc) / (len[i] || 1)
    const [a, b] = [P[i], P[(i + 1) % P.length]]
    out.push(r(a[0] + (b[0] - a[0]) * t - cx), r(a[1] + (b[1] - a[1]) * t - cy))
  }
  return out
}

// pattern-1: stitch, group, place
const loops1 = stitch(parse('pattern-1.svg'))
const motifs1 = groupMotifs(loops1)
if (motifs1.length !== 6 || loops1.length !== 18) console.warn(`note: expected 18 shapes / 6 motifs, got ${loops1.length} / ${motifs1.length}`)

// pattern-2: six standalone shapes, each its own motif
const loops2 = parse('pattern-2.svg').map((segs) => segs)

const all = []
const tilePlacements = []
motifs1.forEach((m, mi) => {
  all.push({ d: pathData(m.loop, m.bb.cx, m.bb.cy), size: [r(m.bb.w), r(m.bb.h)], hit: hitPolygon(m.loop, m.bb.cx, m.bb.cy) })
  for (const u of m.uses) {
    const cx = (((u.bb.cx - XL) % PX) + PX) % PX
    const cy = (((u.bb.cy - YT) % PY) + PY) % PY
    tilePlacements.push([mi, u.o, r(cx), r(cy)])
  }
})
const clusterPlacements = []
loops2.forEach((loop, k) => {
  const bb = bounds(loop)
  all.push({ d: pathData(loop, bb.cx, bb.cy), size: [r(bb.w), r(bb.h)], hit: hitPolygon(loop, bb.cx, bb.cy) })
  clusterPlacements.push([motifs1.length + k, 0, r(bb.cx), r(bb.cy)])
})

const tuple = (rows) => `[\n${rows.map((row) => `  [${row.join(', ')}],`).join('\n')}\n]`
const banner = '// Generated by packages/brand/scripts/build-pattern.mjs from assets/pattern-1.svg and pattern-2.svg. Do not edit.\n'

const data = `${banner}
/** Period of the pattern-1 field in its own units (the artboard is 16667 wide, exactly 2:1). */
export const TILE = { w: ${r(PX)}, h: ${r(PY)} } as const

/** pattern-2 is one un-clipped cluster in its own artboard. */
export const CLUSTER = { w: 2000, h: 2900 } as const

/** Number of motifs that belong to the repeating field; the rest belong to the cluster. */
export const FIELD_MOTIFS = ${motifs1.length}

/** Path data per motif, in the motif's own frame: origin at the bounding-box centre. */
export const MOTIF_D: readonly string[] = [
${all.map((m) => `  ${JSON.stringify(m.d)},`).join('\n')}
]

/** Bounding-box width and height per motif. Orientation (mirror / half turn) does not change them. */
export const MOTIF_SIZE: readonly (readonly [number, number])[] = ${tuple(all.map((m) => m.size))}

/** [motif, orientation (1 = mirror x, 2 = mirror y), x, y] of the 18 shapes in one period of the field. */
export const FIELD_PLACEMENTS: readonly (readonly [number, number, number, number])[] = ${tuple(tilePlacements)}

/** Same for the six shapes of the cluster, in cluster units. */
export const CLUSTER_PLACEMENTS: readonly (readonly [number, number, number, number])[] = ${tuple(clusterPlacements)}
`

const hit = `${banner}
/** Bounding-box width and height per motif (orientation does not change them). */
export const MOTIF_EXTENT: readonly (readonly [number, number])[] = ${tuple(all.map((m) => m.size))}

/** Coarse outline polygon per motif: flat [x0, y0, x1, y1, ...] around the motif centre. */
export const MOTIF_HIT: readonly (readonly number[])[] = [
${all.map((m) => `  [${m.hit.join(',')}],`).join('\n')}
]
`

mkdirSync(outDir, { recursive: true })
writeFileSync(resolve(outDir, 'data.generated.ts'), data)
writeFileSync(resolve(outDir, 'hit.generated.ts'), hit)
console.log(
  `pattern: ${loops1.length} shapes -> ${motifs1.length} motifs (${motifs1.map((m) => m.uses.length).join(',')} uses), cluster ${loops2.length}; ` +
    `data ${data.length} B, hit ${hit.length} B -> ${outDir}`,
)
