import type { CSSProperties, ReactNode } from 'react'

import { LOGO_PATHS } from '@/components/brand/logo-paths'
import type { Locale } from '@/i18n/config'
import s from './Shopfront.module.css'

/*
 * The Brioche shopfront under its arch, drawn in code as cream line-art on the forest green, with
 * gold as the one accent (the rolling pin and the lamplight in the glass). Same building as
 * packages/brand/assets/building.svg and on the same 2000 × 840 canvas, so the hero's sizing maths
 * still holds: arch band, hipped roof with a scalloped valance, oval sign breaking the roofline,
 * running-bond brick wall, a door on the left and two display windows, plants at both ends.
 *
 * Server-rendered and static; HeroStage (client) adds the open/closed lighting and the
 * interactions through the data-* hooks below. Every moving part sits in a wrapper whose
 * `transform` attribute puts its pivot at the local origin, so CSS can rotate it about (0, 0).
 */

const W = 2000
const H = 840

/* ---------- arch ---------- */

// Outer and inner half-ellipses, both standing on y = 817; the band is 62 thick at the crown and
// thickens towards its feet, as in the printed artwork.
const ARCH = 'M37 817 A963 794 0 0 1 1963 817 L1772 817 A772 732 0 0 0 228 817 Z'

/* ---------- plants ---------- */

type Leaf = { a: number; l: number; w: number; c?: number }
type Plant = { id: string; x: number; y: number; leaves: Leaf[]; kind: 'flame' | 'blade' }

const PLANTS: Plant[] = [
  {
    id: 'plant-left',
    kind: 'flame',
    x: 340,
    y: 708,
    leaves: [
      { a: -54, l: 92, w: 34, c: -8 },
      { a: -35, l: 128, w: 38, c: -10 },
      { a: -17, l: 160, w: 40, c: -8 },
      { a: 0, l: 180, w: 42, c: 4 },
      { a: 16, l: 152, w: 40, c: 10 },
      { a: 34, l: 124, w: 36, c: 10 },
      { a: 52, l: 90, w: 32, c: 8 },
    ],
  },
  {
    id: 'plant-left-small',
    kind: 'flame',
    x: 436,
    y: 712,
    leaves: [
      { a: -58, l: 56, w: 30, c: -4 },
      { a: -28, l: 72, w: 34, c: -4 },
      { a: 2, l: 82, w: 36, c: 3 },
      { a: 30, l: 70, w: 32, c: 5 },
      { a: 58, l: 54, w: 28, c: 4 },
    ],
  },
  {
    id: 'plant-right-small',
    kind: 'flame',
    x: 1552,
    y: 712,
    leaves: [
      { a: -44, l: 60, w: 28, c: -4 },
      { a: -15, l: 84, w: 32, c: -3 },
      { a: 12, l: 78, w: 30, c: 4 },
      { a: 40, l: 58, w: 26, c: 4 },
    ],
  },
  {
    id: 'plant-right',
    kind: 'blade',
    x: 1652,
    y: 682,
    leaves: [
      { a: -27, l: 104, w: 22, c: -10 },
      { a: -15, l: 156, w: 26, c: -12 },
      { a: -5, l: 204, w: 28, c: -6 },
      { a: 5, l: 182, w: 26, c: 8 },
      { a: 15, l: 138, w: 24, c: 12 },
      { a: 26, l: 98, w: 20, c: 10 },
    ],
  },
]

/** A leaf standing up from (0, 0): fat and rounded for the flame plants, long and straight for the blades. */
function leafPath({ l, w, c = 0 }: Leaf, kind: Plant['kind']): string {
  const h = w / 2
  if (kind === 'blade') {
    return `M${-h * 0.7} 0 C${-h} ${-l * 0.35} ${-h * 0.9} ${-l * 0.75} ${c} ${-l} C${h * 0.9} ${-l * 0.72} ${h} ${-l * 0.35} ${h * 0.7} 0 Z`
  }
  return `M0 0 C${h * 1.15} ${-l * 0.18} ${h * 1.2} ${-l * 0.64} ${c} ${-l} C${-h * 1.05} ${-l * 0.62} ${-h * 1.15} ${-l * 0.2} 0 0 Z`
}

function veinPath({ l, c = 0 }: Leaf): string {
  return `M0 ${-l * 0.1} Q${c * 0.2} ${-l * 0.5} ${c * 0.7} ${-l * 0.8}`
}

function PlantArt({ plant }: { plant: Plant }) {
  return (
    <g transform={`translate(${plant.x} ${plant.y})`}>
      <g className={s.bend} data-bend={plant.id} data-x={plant.x} data-y={plant.y}>
        {plant.leaves.map((leaf, i) => (
          <g key={i} transform={`rotate(${leaf.a})`}>
            <g
              className={s.leaf}
              style={
                {
                  // each leaf on its own clock: a different period and phase, and a little more travel at the tips
                  '--dur': `${3.6 + ((i * 7) % 5) * 0.45}s`,
                  '--delay': `${-((i * 1.37) % 3.1).toFixed(2)}s`,
                  '--amp': `${(2 + Math.abs(leaf.a) / 22).toFixed(1)}deg`,
                } as CSSProperties
              }
            >
              <path className={s.leafBody} d={leafPath(leaf, plant.kind)} />
              <path className={s.vein} d={veinPath(leaf)} />
            </g>
          </g>
        ))}
      </g>
    </g>
  )
}

/* ---------- small helpers ---------- */

/** A positioned group whose child can be poked (wobble / hop / spin); pivot = (x, y). */
function Pokable({ x, y, name, className, children }: { x: number; y: number; name: string; className?: string; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={`${s.poke} ${className ?? ''}`} data-poke={name}>
        {children}
      </g>
    </g>
  )
}

/** Brioche à tête: fluted base, domed crown and the little head. Bottom centre at (0, 0). */
function Brioche() {
  return (
    <>
      <path d="M-20 0 L-27 -20 H27 L20 0 Z" />
      {/* the puffed crown spills over the tin; the head sits in a little hollow on top */}
      <path d="M-27 -20 C-36 -22 -34 -38 -20 -38 C-14 -38 -12 -40 -10 -41 M10 -41 C12 -40 14 -38 20 -38 C34 -38 36 -22 27 -20" />
      <circle cx="0" cy="-47" r="11" />
      <path className={s.fine} d="M-12 0 L-16 -19 M-4 0 L-5 -19 M4 0 L5 -19 M12 0 L16 -19 M-20 -31 Q-10 -30 -11 -36 M20 -31 Q10 -30 11 -36" />
    </>
  )
}

/** Braided tsoureki. Bottom centre at (0, 0). */
function Tsoureki() {
  // five plump lobes along the top; a strand crosses between each pair
  const joins = [-34, -11, 12, 35]
  return (
    <>
      <path d="M-58 0 C-72 -2 -72 -22 -57 -26 q11 -16 23 -4 q11.5 -16 23 0 q11.5 -16 23 0 q11.5 -16 23 0 q11 -12 22 3 C71 -21 71 -2 58 0 Z" />
      <path className={s.fine} d={joins.map((x) => `M${x - 9} -3 C${x - 7} -12 ${x - 3} -20 ${x} -28`).join(' ')} />
      <path className={s.fine} d="M-50 -14 C-40 -10 -30 -18 -20 -14 S0 -18 10 -14 S30 -18 40 -14" opacity="0.7" />
    </>
  )
}

/** Layer cake under a cherry, on a footed stand. Bottom centre at (0, 0). */
function CakeStand() {
  return (
    <>
      <path d="M-20 0 H20 M0 0 V-22 M-52 -24 H52" />
      <path d="M-38 -26 V-60 Q-38 -68 -30 -68 H30 Q38 -68 38 -60 V-26" />
      <path className={s.fine} d="M-38 -45 H38 M-38 -60 q9.5 11 19 0 q9.5 11 19 0 q9.5 11 19 0 q9.5 11 19 0" />
      <circle cx="0" cy="-75" r="6" />
    </>
  )
}

/** Cup and saucer. Bottom centre at (0, 0). */
function Cup() {
  return (
    <>
      <path d="M-38 -2 Q0 7 38 -2" />
      <path d="M-24 -40 H24 L20 -14 Q17 -5 0 -5 Q-17 -5 -20 -14 Z" />
      <path d="M22 -33 C37 -33 37 -15 19 -17" />
    </>
  )
}

/** Glass jar of koulourakia. Bottom centre at (0, 0). */
function CookieJar() {
  return (
    <>
      <path d="M-30 0 H30 Q36 0 36 -8 V-56 Q36 -64 28 -64 H-28 Q-36 -64 -36 -56 V-8 Q-36 0 -30 0 Z" />
      <path d="M-27 -64 V-72 H27 V-64 M-8 -72 V-80 H8 V-72" />
      <path
        className={s.fine}
        d="M-24 -10 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M2 -14 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0 M-16 -36 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M8 -40 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0"
      />
    </>
  )
}

/** A thread of steam rising from (0, 0). */
const WISP = 'M0 0 C-12 -14 12 -28 0 -42 C-11 -55 8 -66 2 -78'
const WISP_SMALL = 'M0 0 C-7 -9 7 -18 0 -27 C-6 -35 5 -41 1 -48'

/* ---------- the scene ---------- */

const SCALLOP_R = 20
const SCALLOPS = Array.from({ length: 27 }, (_, i) => 1000 - 26 * SCALLOP_R + i * 2 * SCALLOP_R).filter(
  // the ones behind the sign are never seen
  (cx) => Math.abs(cx - 1000) > 110,
)

const DOOR_SIGN: Record<Locale, { open: string; closed: string }> = {
  el: { open: 'ΑΝΟΙΧΤΑ', closed: 'ΚΛΕΙΣΤΑ' },
  en: { open: 'OPEN', closed: 'CLOSED' },
}

export function Shopfront({ locale, className }: { locale: Locale; className?: string }) {
  const sign = DOOR_SIGN[locale]
  return (
    <svg
      className={`${s.art} ${className ?? ''}`}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* the arch dissolves into the green as it rises; the shop itself stays crisp */}
        <linearGradient id="sf-arch" gradientUnits="userSpaceOnUse" x1="0" y1="840" x2="0" y2="0">
          <stop offset="0.5" stopColor="var(--sf-cream)" />
          <stop offset="0.9" stopColor="var(--sf-cream)" stopOpacity="0.14" />
        </linearGradient>
        {/* lamplight inside the shop: bright near the top, deepening towards the floor */}
        <radialGradient id="sf-lamp" cx="0.5" cy="0.22" r="0.95">
          <stop offset="0" stopColor="#ffe2a2" />
          <stop offset="0.45" stopColor="#f2bd5c" />
          <stop offset="1" stopColor="#b8842a" />
        </radialGradient>
        <linearGradient id="sf-spill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fcc969" stopOpacity="0.75" />
          <stop offset="1" stopColor="#fcc969" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="sf-gold" gradientUnits="userSpaceOnUse" x1="0" y1="171" x2="1027" y2="171">
          <stop offset="0" stopColor="#a87619" />
          <stop offset="0.55" stopColor="#dcaa4e" />
          <stop offset="1" stopColor="#fcc969" />
        </linearGradient>
        {/* running bond: two courses of 80 × 32 bricks with 8-wide joints; a joint lies on x = 540 */}
        <pattern id="sf-bricks" patternUnits="userSpaceOnUse" x="540" y="377" width="88" height="80">
          <rect width="88" height="80" fill="var(--sf-ground)" />
          <path className={s.mortar} d="M0 0 H88 M0 40 H88 M0 80 H88 M0 0 V40 M88 0 V40 M44 40 V80" />
        </pattern>
      </defs>

      {/* ---- arch and ground ---- */}
      <g className={s.arch}>
        <path d={ARCH} fill="url(#sf-arch)" />
        <rect x="37" y="770" width="1926" height="70" className={s.cream} />
        <path className={s.line} d="M226 734 H1774" />
        <path
          className={s.paving}
          d="M262 746 V764 M318 746 V764 M374 746 V764 M430 746 V764 M486 746 V764 M1514 746 V764 M1570 746 V764 M1626 746 V764 M1682 746 V764 M1738 746 V764"
        />
      </g>

      {/* ---- plants and their pots ---- */}
      <g className={s.plants}>
        {PLANTS.map((p) => (
          <PlantArt key={p.id} plant={p} />
        ))}
        {/* left: a long trough; right: a round pot and a small one by the wall */}
        <path className={s.pot} d="M272 700 H486 L476 738 H282 Z" />
        <path className={s.fineLine} d="M280 711 H478" />
        <path className={s.pot} d="M1604 680 H1700 L1688 738 H1616 Z" />
        <rect className={s.pot} x="1596" y="668" width="112" height="18" rx="5" />
        <path className={s.pot} d="M1526 704 H1578 L1572 738 H1532 Z" />
        {/* brush targets (the leaves themselves are too thin to find with a finger) */}
        <rect className={s.hit} data-rustle="plant-left" data-rustle-2="plant-left-small" x="262" y="510" width="232" height="228" />
        <rect className={s.hit} data-rustle="plant-right" data-rustle-2="plant-right-small" x="1508" y="470" width="214" height="268" />
      </g>

      {/* ---- chimney, behind the roof ---- */}
      <g className={s.chimney}>
        <rect className={s.solid} x="1288" y="236" width="52" height="76" />
        <rect className={s.solid} x="1278" y="224" width="72" height="16" rx="4" />
        <g transform="translate(1314 216)">
          <path className={s.steam} d={WISP} />
          <path className={s.steam} d={WISP} />
          <path className={s.steam} d={WISP} />
        </g>
      </g>

      {/* ---- wall ---- */}
      <rect className={s.wall} x="496" y="377" width="1008" height="393" fill="url(#sf-bricks)" />

      {/* ---- door: the leaf swings in on its left hinge, showing the lit shop behind ---- */}
      <g className={s.door}>
        <rect className={s.solid} x="552" y="461" width="225" height="309" />
        <rect className={`${s.lit} ${s.interior}`} x="566" y="476" width="197" height="294" fill="url(#sf-lamp)" />
        <path className={s.spill} d="M566 770 H763 L850 840 H470 Z" fill="url(#sf-spill)" />
        <g className={s.leafDoor}>
          <rect className={s.solid} x="566" y="476" width="197" height="294" />
          <rect className={s.glassDark} x="582" y="492" width="156" height="200" />
          <rect className={s.lit} x="582" y="492" width="156" height="200" fill="url(#sf-lamp)" />
          <rect className={s.frameLine} x="582" y="492" width="156" height="200" />
          <rect className={s.fineLine} x="582" y="708" width="156" height="46" rx="3" />
          <path className={s.handle} d="M751 594 V676" />
          {/* the hanging sign, on its nail */}
          <g transform="translate(660 506)">
            <g className={s.doorSign}>
              <path className={s.fineLine} d="M0 0 L-34 32 M0 0 L34 32" />
              <circle cx="0" cy="0" r="4" className={s.cream} />
              <rect className={s.cream} x="-50" y="30" width="100" height="40" rx="7" />
              <text className={`${s.signText} ${s.signOpen}`} x="0" y="56.5" textLength="80" lengthAdjust="spacingAndGlyphs">
                {sign.open}
              </text>
              <text className={`${s.signText} ${s.signClosed}`} x="0" y="56.5" textLength="80" lengthAdjust="spacingAndGlyphs">
                {sign.closed}
              </text>
            </g>
          </g>
        </g>
        <rect className={s.frameLine} x="552" y="461" width="225" height="309" />
        <rect className={s.hit} data-door="" x="548" y="457" width="233" height="313" />
      </g>

      {/* ---- display windows ---- */}
      <g className={s.windows}>
        <rect className={s.glassDark} x="872" y="461" width="592" height="309" />
        <rect className={s.lit} x="872" y="461" width="592" height="309" fill="url(#sf-lamp)" />

        <g className={s.goods}>
          {/* left window: a shelf of brioches; on the counter a braided tsoureki and a cake */}
          <path d="M896 590 H1154 M918 590 l12 14 M1132 590 l-12 14" />
          <Pokable x={950} y={587} name="bun">
            <Brioche />
          </Pokable>
          <Pokable x={1026} y={587} name="bun">
            <Brioche />
          </Pokable>
          <Pokable x={1102} y={587} name="bun">
            <Brioche />
          </Pokable>
          <path d="M880 712 H1170" />
          <Pokable x={958} y={708} name="tsoureki">
            <Tsoureki />
          </Pokable>
          <Pokable x={1096} y={708} name="cake">
            <CakeStand />
          </Pokable>

          {/* right window: a pendant lamp, a coffee with steam, a jar of koulourakia */}
          <path d="M1178 712 H1460" />
          <g transform="translate(1318 507)">
            <g className={s.lamp} data-lamp="">
              <path d="M0 0 V40" />
              <path d="M-5 40 C-30 44 -36 64 -36 72 H36 C36 64 30 44 5 40 Z" />
              <circle className={s.bulb} cx="0" cy="80" r="7" />
            </g>
          </g>
          <Pokable x={1250} y={708} name="cup">
            <Cup />
            <g className={s.cupSteam}>
              <g transform="translate(-8 -48)">
                <path className={s.steamSmall} d={WISP_SMALL} />
              </g>
              <g transform="translate(8 -50)">
                <path className={s.steamSmall} d={WISP_SMALL} />
              </g>
            </g>
          </Pokable>
          <Pokable x={1388} y={708} name="jar">
            <CookieJar />
          </Pokable>
        </g>

        <rect className={s.frameLine} x="872" y="461" width="592" height="309" />
        <path className={s.frameLine} d="M1174 461 V770" />
        <path className={s.thinFrame} d="M872 503 H1464" />
      </g>

      {/* ---- roof, valance and sign ---- */}
      <g className={s.roof}>
        <path className={s.roofShape} d="M592 290 H1408 L1552 352 H448 Z" />
        <path className={s.tiles} d="M556 311 H1444 M512 331 H1488" />
        <g className={s.scallops}>
          {SCALLOPS.map((cx, i) => (
            <g key={cx} transform={`translate(${cx} 378)`}>
              <path
                className={`${s.scallop} ${i % 2 ? s.scallopFilled : ''}`}
                style={{ '--i': i } as CSSProperties}
                d={`M${-SCALLOP_R} 0 A${SCALLOP_R} ${SCALLOP_R} 0 0 0 ${SCALLOP_R} 0 Z`}
              />
            </g>
          ))}
        </g>
        <rect className={s.fascia} x="432" y="350" width="1136" height="30" rx="15" />
      </g>

      <g className={s.sign} data-poke="sign">
        <ellipse className={s.signOval} cx="1000" cy="322" rx="162" ry="102" />
        <ellipse className={s.signInner} cx="1000" cy="322" rx="145" ry="86" />
        <g transform="translate(1000 322)">
          <g className={s.pin}>
            <g transform="scale(0.27) translate(-513.7 -168.4)" fill="url(#sf-gold)">
              {/* handles as drawn; the hairline barrel arcs get a stroke so they survive at phone size */}
              {LOGO_PATHS.slice(0, 4).map((d, i) => (
                <path key={i} d={d} stroke={i > 1 ? 'url(#sf-gold)' : undefined} strokeWidth={i > 1 ? 12 : undefined} />
              ))}
            </g>
          </g>
        </g>
      </g>

      {/* ---- a sparrow on the ridge ---- */}
      <Pokable x={690} y={285} name="bird" className={s.bird}>
        <g className={s.birdIdle}>
          <path
            className={s.cream}
            d="M-22 -22 C-22 -33 -5 -35 -3 -24 C3 -22 11 -20 17 -18 L33 -25 L25 -12 C18 -4 6 -2 -6 -4 C-16 -6 -22 -12 -22 -22 Z"
          />
          <path className={s.cream} d="M-21 -26 L-31 -22 L-21 -19 Z" />
          <circle cx="-13" cy="-26" r="2.6" fill="var(--sf-ground)" />
          <path className={s.wing} d="M-6 -17 C2 -14 10 -13 18 -15" />
          <path className={s.legs} d="M-8 -4 L-9 0 M-1 -4 L0 0" />
        </g>
      </Pokable>
    </svg>
  )
}
