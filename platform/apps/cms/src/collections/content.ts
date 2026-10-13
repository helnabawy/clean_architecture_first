import type { CollectionConfig } from 'payload'

import { canEditContent, publishedOrSignedIn } from '@/access/roles'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import { pathFor, type Locale } from '@/lib/paths'
import { slugIndex } from '@/fields'

export const PREVIEW_BREAKPOINTS = [
  { label: 'Mobile', name: 'mobile', width: 390, height: 844 },
  { label: 'Tablet', name: 'tablet', width: 834, height: 1112 },
  { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
]

/** URL the admin iframes for live preview; the landing app verifies the secret and enables draft mode. */
export function previewURL(collection: string, data: Record<string, unknown>, locale: string): string | null {
  const path = pathFor(collection, data as never, locale as Locale)
  const tenant = typeof data.tenant === 'object' && data.tenant ? (data.tenant as { id: unknown }).id : data.tenant
  if (!path || !tenant) return null
  const params = new URLSearchParams({
    secret: process.env.PREVIEW_SECRET ?? '',
    tenant: String(tenant),
    path,
  })
  return `${process.env.LANDING_URL}/api/preview?${params}`
}

type Options = Omit<CollectionConfig, 'slug'> & { slug: string; group?: string; useAsTitle?: string }

/**
 * Publishable, tenant-scoped, previewable content. Drafts autosave so the
 * live preview updates while editing; nothing is public until "Publish".
 */
export function contentCollection({ slug, group = 'Content', useAsTitle = 'title', admin, hooks, ...rest }: Options): CollectionConfig {
  return {
    slug,
    indexes: slugIndex,
    access: {
      read: publishedOrSignedIn,
      create: canEditContent,
      update: canEditContent,
      delete: canEditContent,
    },
    versions: {
      drafts: { autosave: { interval: 400 }, schedulePublish: true },
      maxPerDoc: 50,
    },
    admin: {
      group,
      useAsTitle,
      defaultColumns: [useAsTitle, 'slug', '_status', 'updatedAt'],
      livePreview: {
        url: ({ data, locale }) => previewURL(slug, data, locale.code),
        breakpoints: PREVIEW_BREAKPOINTS,
      },
      preview: (data, { locale }) => previewURL(slug, data, locale),
      ...admin,
    },
    hooks: {
      ...hooks,
      afterChange: [...(hooks?.afterChange ?? []), revalidateAfterChange(slug)],
      afterDelete: [...(hooks?.afterDelete ?? []), revalidateAfterDelete(slug)],
    },
    ...rest,
  }
}
