/*
 * THE PATTERN, AS CODE
 *
 * What the brand artwork actually is (found by parsing packages/brand/assets/pattern-1.svg):
 *  - A Matisse-style cut-out field: fat, hand-cut organic shapes (palmate fans of 3-5 curved
 *    fingers, a stack of pill-like bars, a notched blob, kidney beans) packed so that every shape
 *    is separated from its neighbours by one even gutter of ground colour; fingers of one shape
 *    curl into the gaps of the next. All edges soft, no straight runs, no dots.
 *  - The file is one compound path of 29 sub-paths, but 11 are slivers of shapes the artboard cut
 *    at its edge: the tile is PERIODIC, 16667 x 8333 units (exactly 2:1, repeats seamlessly in x
 *    and y). Stitched back together there are 18 whole shapes.
 *  - Those 18 are only SIX hand-drawn motifs, each used three times: as drawn, flipped
 *    top-to-bottom, and turned 180 degrees (never mirrored left-right). Three big ones (about
 *    3400-3800 wide x 3500-5800 tall: the fans), three small ones (1250-1870 wide: a notched
 *    blob, a bean, a pill). Roughly one shape per 4000 x 4000 cell, two rows of four-ish.
 *  - pattern-2.svg is a separate, un-clipped cluster of six unrelated shapes in one 2000 x 2900
 *    box (the "blob" used on cards and banners).
 *
 * How it is built here (hybrid): the real outlines are the motif library (data.generated.ts, made by
 * packages/brand/scripts/build-pattern.mjs: 6 + 6 paths, integer units, ~7 KB gzipped). Code does the
 * rest: the 18 placements of the periodic tile, tiling to any size and aspect, scale, offset /
 * mirror variation per `seed`, tone, fades, and (PatternField) the pointer response. The interlocking
 * layout is hand-composed, so it is reused as drawn rather than re-generated; a generative arranger
 * could not keep the gutters even without the original's per-shape fitting.
 *
 * Server-renderable and deterministic: no randomness at render, no client state. Shapes are <use>
 * references to <PatternDefs/> (mounted once in SiteFooter), centred on their own origin so the
 * pointer response can transform each one about its centre.
 */
import type { CSSProperties } from 'react'

import { CLUSTER, TILE } from './data.generated'
import { clusterInstances, fieldInstances, type Flip, type Instance, variation } from './layout'
import styles from './Pattern.module.css'

export type PatternTone = 'soft-on-forest' | 'sage-on-forest' | 'forest-on-deep' | 'shade-on-cream'
export type PatternFade = 'none' | 'bottom' | 'top' | 'both' | 'radial'

export type PatternProps = {
  /** `field` is the repeating pattern-1 tile; `cluster` the six-shape pattern-2 blob (fills its parent, contained). */
  variant?: 'field' | 'cluster'
  /** Ready-made fill + hover tint. Default `soft-on-forest` (tone-on-tone on green). */
  tone?: PatternTone
  /** Explicit CSS fill colour instead of a tone (the hover tint then comes from `--pt-hi`). */
  color?: string
  /** What shapes drift towards under the pointer: a lighter step of the tone, or a faint gold tint. */
  highlight?: 'lift' | 'gold'
  /** Width of one repeat of the field, in rem (smaller = denser). Brand default 64. Field only. */
  scale?: number
  /** Any string/number: picks a stable offset into the tile and a mirroring, so sections differ. */
  seed?: string | number
  /** Offset into the tile as fractions [0..1) of one repeat (overrides the seed's). */
  offset?: readonly [number, number]
  /** Mirror the whole field (overrides the seed's). */
  flip?: Flip
  /** Extent drawn, in rem. Must cover the parent (the parent clips). Field only. */
  width?: number
  height?: number
  /**
   * Which edge of the pattern's box the tiling is registered to (the tile boundary lines up with it, as
   * `background-position` would): left (default), centre or right. Field only.
   */
  align?: 'start' | 'center' | 'end'
  fade?: PatternFade
  /** Where the fade begins and ends, percent along it (see Pattern.module.css). */
  fadeFrom?: number
  fadeTo?: number
  opacity?: number
  className?: string
  style?: CSSProperties
}

const TONE_CLASS: Record<PatternTone, string> = {
  'soft-on-forest': styles.softOnForest,
  'sage-on-forest': styles.sageOnForest,
  'forest-on-deep': styles.forestOnDeep,
  'shade-on-cream': styles.shadeOnCream,
}
const FADE_CLASS: Record<Exclude<PatternFade, 'none'>, string> = {
  bottom: styles.fadeBottom,
  top: styles.fadeTop,
  both: styles.fadeBoth,
  radial: styles.fadeRadial,
}

export function Pattern({
  variant = 'field',
  tone = 'soft-on-forest',
  color,
  highlight = 'lift',
  scale = 64,
  seed,
  offset,
  flip,
  width = 160,
  height = 64,
  align = 'start',
  fade = 'none',
  fadeFrom,
  fadeTo,
  opacity,
  className,
  style,
}: PatternProps) {
  const v = variation(seed, offset, flip)
  const cluster = variant === 'cluster'

  const unitsPerRem = TILE.w / scale
  const vbW = cluster ? CLUSTER.w : Math.round(width * unitsPerRem)
  const vbH = cluster ? CLUSTER.h : Math.round(height * unitsPerRem)
  // Register the tiling to the chosen edge, then add the variation offset on top.
  const frac = (n: number) => n - Math.floor(n)
  // (the field is shifted left by `offset` tiles, so a tile boundary wanted at x needs offset = -x / tile)
  const phase = align === 'end' ? frac(-vbW / TILE.w) : align === 'center' ? frac(-(vbW / 2 - TILE.w / 2) / TILE.w) : 0
  const items: Instance[] = cluster ? clusterInstances(v.flip) : fieldInstances(vbW, vbH, v.ox + phase, v.oy, v.flip)

  const vars: Record<string, string | number> = {}
  if (color) vars['--pt-fill'] = color
  if (fadeFrom !== undefined) vars['--pf-from'] = `${fadeFrom}%`
  if (fadeTo !== undefined) vars['--pf-to'] = `${fadeTo}%`
  if (opacity !== undefined) vars.opacity = opacity

  const svgStyle: CSSProperties = cluster
    ? {}
    : {
        width: `${width}rem`,
        height: `${height}rem`,
        ...(align === 'center' ? { left: `calc(50% - ${width / 2}rem)` } : align === 'end' ? { left: 'auto', right: 0 } : {}),
      }

  return (
    <div
      aria-hidden="true"
      data-pattern={variant}
      className={[
        styles.root,
        color ? '' : TONE_CLASS[tone],
        highlight === 'gold' ? styles.gold : '',
        fade === 'none' ? '' : FADE_CLASS[fade],
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ ...vars, ...style } as CSSProperties}
    >
      <svg
        className={cluster ? `${styles.svg} ${styles.cluster}` : styles.svg}
        viewBox={`0 0 ${vbW} ${vbH}`}
        preserveAspectRatio="xMidYMid meet"
        focusable="false"
        style={svgStyle}
      >
        {items.map((it, i) => (
          <g key={i} transform={`translate(${it.x} ${it.y})`}>
            <use href={it.orient ? `#bp-${it.motif}-${it.orient}` : `#bp-${it.motif}`} className={styles.sh} />
          </g>
        ))}
      </svg>
    </div>
  )
}
