import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
} from 'payload'

/**
 * Cache invalidation for the frontend data cache (see `src/lib/payload-data.ts`).
 * Uses `revalidateTag(tag, { expire: 0 })` so editors see changes on the next request
 * (no stale-while-revalidate window). Never throws: outside a Next request (seed script,
 * migrations, `payload run`) it is skipped.
 */
export type CacheTag = 'menu' | 'site-settings'

async function invalidate(tag: CacheTag, context: Record<string, unknown> | undefined) {
  if (context?.disableRevalidate) return
  try {
    const { revalidateTag } = await import('next/cache')
    revalidateTag(tag, { expire: 0 })
  } catch {
    // Not running inside Next: nothing cached to invalidate.
  }
}

export const revalidateCollectionChange =
  (tag: CacheTag): CollectionAfterChangeHook =>
  async ({ doc, req }) => {
    await invalidate(tag, req.context)
    return doc
  }

export const revalidateCollectionDelete =
  (tag: CacheTag): CollectionAfterDeleteHook =>
  async ({ doc, req }) => {
    await invalidate(tag, req.context)
    return doc
  }

export const revalidateGlobalChange =
  (tag: CacheTag): GlobalAfterChangeHook =>
  async ({ doc, req }) => {
    await invalidate(tag, req.context)
    return doc
  }
