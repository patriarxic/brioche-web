// Copies the brand SVGs into the web app's public folder (apps/web/public/brand, git-ignored).
import { cpSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const from = resolve(here, '../assets')
const to = resolve(here, '../../../apps/web/public/brand')
mkdirSync(to, { recursive: true })
cpSync(from, to, { recursive: true })
console.log(`brand assets -> ${to}`)
