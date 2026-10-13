import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { tagFor } from '@/lib/paths'

const tenantId = (doc: { tenant?: unknown }) =>
  typeof doc.tenant === 'object' && doc.tenant !== null ? (doc.tenant as { id: string | number }).id : doc.tenant

async function send(tags: string[], req: { payload: { logger: { warn: (m: string) => void } } }) {
  const url = process.env.LANDING_URL
  const secret = process.env.REVALIDATE_SECRET
  if (!url || !secret) return
  try {
    await fetch(`${url}/api/revalidate`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${secret}` },
      body: JSON.stringify({ tags }),
      signal: AbortSignal.timeout(3000),
    })
  } catch (err) {
    // A failed revalidation must never block an editor's save; ISR will catch up.
    req.payload.logger.warn(`Revalidate failed for ${tags.join(', ')}: ${String(err)}`)
  }
}

function tagsFor(collection: string, doc: Record<string, unknown>): string[] {
  const tenant = tenantId(doc)
  if (tenant === undefined || tenant === null) return []
  const t = tenant as string | number
  const tags = [tagFor.collection(t, collection)]
  if (typeof doc.slug === 'string') tags.push(tagFor.doc(t, collection, doc.slug))
  // Brand, theme and navigation affect every page of the tenant.
  if (['brand', 'themes', 'navigation'].includes(collection)) tags.push(tagFor.tenant(t))
  return tags
}

/** Only published changes reach the public cache; drafts are served live in preview. */
export const revalidateAfterChange =
  (collection: string): CollectionAfterChangeHook =>
  async ({ doc, previousDoc, req, context }) => {
    if (context.disableRevalidate) return doc
    const published = doc._status === undefined || doc._status === 'published'
    const unpublished = previousDoc?._status === 'published' && doc._status !== 'published'
    if (published || unpublished) {
      const tags = [...tagsFor(collection, doc), ...(previousDoc?.slug !== doc.slug ? tagsFor(collection, previousDoc ?? {}) : [])]
      if (tags.length) await send([...new Set(tags)], req)
    }
    return doc
  }

export const revalidateAfterDelete =
  (collection: string): CollectionAfterDeleteHook =>
  async ({ doc, req }) => {
    const tags = tagsFor(collection, doc)
    if (tags.length) await send(tags, req)
    return doc
  }
