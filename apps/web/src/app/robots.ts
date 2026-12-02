import type { MetadataRoute } from 'next'

import { isIndexable, siteUrl } from '@/i18n/config'

export default function robots(): MetadataRoute.Robots {
  // Temporary / staging hosts: keep every crawler out and advertise no sitemap.
  if (!isIndexable()) return { rules: [{ userAgent: '*', disallow: '/' }] }
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api/'] }],
    sitemap: `${siteUrl()}/sitemap.xml`,
    host: siteUrl(),
  }
}
