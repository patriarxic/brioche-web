import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

/**
 * Same rule as `isIndexable` in src/i18n/config.ts (that file can't be imported here): only the
 * production host is indexable. NEXT_PUBLIC_SITE_URL is fixed at build time, so this is too.
 */
function isIndexable(): boolean {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || '').trim() || 'https://briochexanthi.com'
  try {
    const host = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`).hostname.toLowerCase()
    return host === 'briochexanthi.com' || host === 'www.briochexanthi.com'
  } catch {
    return false
  }
}

const nextConfig: NextConfig = {
  // Self-contained server bundle for the Docker image (.next/standalone).
  output: 'standalone',
  // Trace dependencies from the workspace root so pnpm's symlinked packages are included.
  outputFileTracingRoot: path.resolve(dirname, '../..'),
  // The brand package ships raw CSS/SVG from the workspace.
  transpilePackages: ['@brioche/brand'],
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          ...(isIndexable() ? [] : [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }]),
        ],
      },
    ]
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    // pnpm workspace: dependencies (incl. `next`) are symlinked from the repo root's node_modules.
    root: path.resolve(dirname, '../..'),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
