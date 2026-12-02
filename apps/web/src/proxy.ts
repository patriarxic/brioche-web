import { NextResponse, type NextRequest } from 'next/server'

/**
 * Locale routing. Every frontend route lives under `app/(frontend)/[locale]`.
 *  - `/en/…`  → served as is.
 *  - `/el/…`  → permanently redirected to the unprefixed URL (Greek is the default).
 *  - anything else → rewritten to `/el/…` (URL in the browser stays unprefixed).
 *
 * Payload (`/admin`, `/api`), Next internals and any file with an extension are excluded by the
 * matcher, so they never reach this function.
 */
const DEFAULT_LOCALE = 'el'
const PREFIXED = ['en']

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const first = pathname.split('/')[1]

  if (PREFIXED.includes(first)) return NextResponse.next()

  if (first === DEFAULT_LOCALE) {
    const url = request.nextUrl.clone()
    url.pathname = pathname.slice(DEFAULT_LOCALE.length + 1) || '/'
    return NextResponse.redirect(url, 308)
  }

  const url = request.nextUrl.clone()
  url.pathname = `/${DEFAULT_LOCALE}${pathname === '/' ? '' : pathname}`
  return NextResponse.rewrite(url)
}

export const config = {
  matcher: [
    // Skip Payload (admin + REST/GraphQL), Next internals, metadata routes and anything with a file extension.
    '/((?!(?:admin|api|_next|_vercel)(?:/|$)|.*\\..*).*)',
  ],
}
