import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Categories } from './collections/Categories'
import { OptionGroups } from './collections/OptionGroups'
import { MenuItems } from './collections/MenuItems'
import { SiteSettings } from './globals/SiteSettings'
import { siteUrl } from '@/i18n/config'
import { migrations } from './migrations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: '— Brioche',
    },
    components: {
      graphics: {
        Logo: '/components/admin/Logo',
        Icon: '/components/admin/Icon',
      },
    },
  },
  localization: {
    locales: [
      { code: 'el', label: 'Ελληνικά' },
      { code: 'en', label: 'English' },
    ],
    defaultLocale: 'el',
    fallback: true,
  },
  collections: [Categories, MenuItems, OptionGroups, Media, Users],
  globals: [SiteSettings],
  // The admin uses REST; nothing consumes GraphQL.
  graphQL: { disable: true },
  editor: lexicalEditor(),
  /*
   * Origins allowed to send the admin login cookie: the Origin header must match one entry exactly
   * (scheme + host + port). Requests without Origin pass only if the browser says Sec-Fetch-Site is
   * same-origin/same-site/none. To serve the admin on another hostname, add its origin here.
   */
  csrf: [
    ...new Set([
      siteUrl(),
      'https://briochexanthi.com',
      'https://www.briochexanthi.com',
      'https://brioche.patriarxis.com',
      'http://127.0.0.1:8130',
      'http://localhost:8130',
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      'http://localhost:3100',
      'http://127.0.0.1:3100',
    ]),
  ],
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
    // Schema changes go through migrations in every environment (no dev-mode push), so local and
    // production databases never drift: `pnpm --filter @brioche/web payload migrate:create`, then `migrate`.
    push: false,
    prodMigrations: migrations,
  }),
  sharp,
  plugins: [],
})
