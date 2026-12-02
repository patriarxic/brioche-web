// Builds the favicon / app icons / Open Graph image from the brand SVGs into apps/web/public.
// Run: node packages/brand/scripts/build-icons.mjs   (uses `sharp` from apps/web)
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const assets = resolve(here, '../assets')
const web = resolve(here, '../../../apps/web')
const pub = resolve(web, 'public')
const sharp = createRequire(resolve(web, 'package.json'))('sharp')

const GREEN = '#294535'
const DEEP = '#224332'
const SAGE = '#3f675b'
const gold = (id) =>
  `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="171" x2="1027" y2="171"><stop offset="0" stop-color="#a87619"/><stop offset=".55" stop-color="#dcaa4e"/><stop offset="1" stop-color="#fcc969"/></linearGradient>`

// Logo paths come from the web app's Logo component source (single source of truth).
const logoSrc = readFileSync(resolve(web, 'src/components/brand/logo-paths.ts'), 'utf8')
const LOGO = [...logoSrc.matchAll(/^\s+"(M[^"]+)",$/gm)].map((m) => m[1])
const logoGroup = (paths, fill) => `<g fill="${fill}">${paths.map((d) => `<path d="${d}"/>`).join('')}</g>`

const patternPath = readFileSync(resolve(assets, 'pattern-1.svg'), 'utf8').match(/<path d="([^"]+)"/)[1]

// --- Icon: the rolling pin, diagonal on a forest-green rounded square.
const icon = (size, radius) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${size}" height="${size}">
<defs>${gold('g')}</defs>
<rect width="512" height="512" rx="${radius}" fill="${GREEN}"/>
<g transform="translate(256 256) rotate(-38) scale(0.47) translate(-514 -168)">${logoGroup(LOGO.slice(0, 4), 'url(#g)')}</g>
</svg>`

writeFileSync(resolve(pub, 'icon.svg'), icon(512, 112))
await sharp(Buffer.from(icon(512, 0))).resize(180, 180).png().toFile(resolve(pub, 'apple-icon.png'))
await sharp(Buffer.from(icon(512, 112))).resize(192, 192).png().toFile(resolve(pub, 'icon-192.png'))
await sharp(Buffer.from(icon(512, 112))).resize(512, 512).png().toFile(resolve(pub, 'icon-512.png'))

// favicon.ico = a single 32×32 PNG wrapped in an ICO container.
const png32 = await sharp(Buffer.from(icon(512, 96))).resize(32, 32).png().toBuffer()
const header = Buffer.alloc(22)
header.writeUInt16LE(0, 0)
header.writeUInt16LE(1, 2)
header.writeUInt16LE(1, 4)
header.writeUInt8(32, 6)
header.writeUInt8(32, 7)
header.writeUInt16LE(1, 10)
header.writeUInt16LE(32, 12)
header.writeUInt32LE(png32.length, 14)
header.writeUInt32LE(22, 18)
writeFileSync(resolve(pub, 'favicon.ico'), Buffer.concat([header, png32]))

// --- Open Graph: the business card — sage pattern on deep green, logo on a dark disc.
const og = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
<defs>${gold('g')}</defs>
<rect width="1200" height="630" fill="${DEEP}"/>
<g transform="translate(-40 -10) scale(0.08)" fill="${SAGE}"><path d="${patternPath}"/></g>
<circle cx="600" cy="315" r="262" fill="${DEEP}"/>
<circle cx="600" cy="315" r="262" fill="none" stroke="${GREEN}" stroke-width="14" opacity=".6"/>
<g transform="translate(600 315) scale(0.39) translate(-514 -171)">${logoGroup(LOGO, 'url(#g)')}</g>
</svg>`
await sharp(Buffer.from(og)).png().toFile(resolve(pub, 'og.png'))

console.log('icons + og.png ->', pub)
