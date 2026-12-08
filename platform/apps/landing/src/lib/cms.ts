/**
 * Read-only client for the CMS REST API.
 *
 * Published reads are cached in the Next data cache under tenant-scoped tags
 * (`t:<tenant>:<collection>[:<slug>]`, `t:<tenant>`); the CMS calls
 * /api/revalidate with the same tags on publish. Draft reads (live preview)
 * bypass the cache and authenticate as the CMS service user.
 */
import type { Locale } from './types'

const CMS_URL = process.env.CMS_URL ?? 'http://localhost:3000'

export const tags = {
  doc: (tenant: number, collection: string, slug: string) => `t:${tenant}:${collection}:${slug}`,
  collection: (tenant: number, collection: string) => `t:${tenant}:${collection}`,
  tenant: (tenant: number) => `t:${tenant}`,
}

type Query = Record<string, unknown>

/** Payload's REST API reads nested `where` objects as bracketed query keys. */
function encode(params: Query, prefix = ''): string[] {
  return Object.entries(params).flatMap(([key, value]) => {
    if (value === undefined || value === null) return []
    const name = prefix ? `${prefix}[${key}]` : key
    if (typeof value === 'object') return encode(value as Query, name)
    return [`${encodeURIComponent(name)}=${encodeURIComponent(String(value))}`]
  })
}

export type ReadOptions = {
  locale: Locale
  draft?: boolean
  tags: string[]
  /** Seconds before a cached read is refreshed regardless of tags (for data the CMS cannot tag). */
  revalidate?: number
}

export class CMSError extends Error {}

async function get<T>(path: string, params: Query, { locale, draft, tags: cacheTags, revalidate }: ReadOptions): Promise<T> {
  const query = encode({ ...params, locale, 'fallback-locale': 'en', draft: draft ? 'true' : undefined }).join('&')
  const url = `${CMS_URL}/api/${path}?${query}`
  const res = await fetch(url, {
    headers: draft && process.env.CMS_API_KEY ? { Authorization: `users API-Key ${process.env.CMS_API_KEY}` } : undefined,
    ...(draft ? { cache: 'no-store' } : { cache: 'force-cache', next: { tags: cacheTags, ...(revalidate ? { revalidate } : {}) } }),
  })
  if (!res.ok) throw new CMSError(`CMS ${res.status} for ${path}`)
  return res.json() as Promise<T>
}

type List<T> = { docs: T[]; totalDocs: number }

/** One page of a list, with the counts a pager needs. */
export type Paged<T> = { docs: T[]; page: number; totalPages: number; totalDocs: number }

export async function find<T>(collection: string, params: Query, opts: ReadOptions): Promise<T[]> {
  const data = await get<List<T>>(collection, { depth: 1, limit: 100, ...params }, opts)
  return data.docs
}

export async function findPage<T>(collection: string, params: Query & { page: number; limit: number }, opts: ReadOptions): Promise<Paged<T>> {
  const data = await get<List<T> & { page?: number; totalPages?: number }>(collection, { depth: 1, ...params }, opts)
  return { docs: data.docs, page: data.page ?? params.page, totalPages: data.totalPages ?? 1, totalDocs: data.totalDocs }
}

export async function findOne<T>(collection: string, params: Query, opts: ReadOptions): Promise<T | null> {
  const docs = await find<T>(collection, { ...params, limit: 1 }, opts)
  return docs[0] ?? null
}

/** Absolute URL for a CMS media path. */
export const mediaURL = (path?: string | null) => (path ? (path.startsWith('http') ? path : `${CMS_URL}${path}`) : null)

export { CMS_URL }

/**
 * Where a project's brochure downloads from: the per-language link when an
 * editor set one (e.g. a Google Drive direct-download link), else the uploaded PDF.
 */
export function brochureHref(p: { brochure?: unknown; brochureLink?: string | null } | null | undefined): string | null {
  if (!p) return null
  if (p.brochureLink) return p.brochureLink
  const file = p.brochure && typeof p.brochure === 'object' ? (p.brochure as { url?: string | null }).url : null
  return mediaURL(file)
}
