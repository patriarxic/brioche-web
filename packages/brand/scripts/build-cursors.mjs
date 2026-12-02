// Renders the cursor SVGs (packages/brand/assets/cursors) to PNG at 1x (32 px) and 2x (64 px) into
// apps/web/public/brand/cursors, next to the SVG copies made by sync-assets. Runs as part of `sync`.
// Run: node packages/brand/scripts/build-cursors.mjs   (uses `sharp` from apps/web)
import { mkdirSync, readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const from = resolve(here, '../assets/cursors')
const web = resolve(here, '../../../apps/web')
const to = resolve(web, 'public/brand/cursors')
const sharp = createRequire(resolve(web, 'package.json'))('sharp')

const SIZE = 32 // CSS px; browsers ignore or shrink cursor images above 32 × 32
mkdirSync(to, { recursive: true })

const files = readdirSync(from).filter((f) => f.endsWith('.svg'))
await Promise.all(
  files.map(async (file) => {
    const src = readFileSync(resolve(from, file))
    const svg = src.toString('utf8')
    if (!/<svg[^>]*\swidth="32"[^>]*\sheight="32"/.test(svg) || !/data-hotspot="\d+ \d+"/.test(svg)) {
      throw new Error(`${file}: a cursor SVG needs width="32" height="32" and data-hotspot="x y"`)
    }
    const name = basename(file, '.svg')
    // density 72 = 1 SVG unit per pixel; 144 doubles it
    for (const [scale, suffix] of [
      [1, ''],
      [2, '@2x'],
    ]) {
      await sharp(src, { density: 72 * scale })
        .resize(SIZE * scale, SIZE * scale)
        .png({ compressionLevel: 9 })
        .toFile(resolve(to, `${name}${suffix}.png`))
    }
  }),
)
console.log(`${files.length} cursors (1x + 2x png) -> ${to}`)
