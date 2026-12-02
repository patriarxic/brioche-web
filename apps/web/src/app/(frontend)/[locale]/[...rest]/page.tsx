import { notFound } from 'next/navigation'

/** Any unknown path under a locale renders the branded `[locale]/not-found.tsx` (with header/footer). */
export default function CatchAll() {
  notFound()
}
