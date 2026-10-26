/**
 * Public URL of each document on the landing site. Shared by live preview,
 * revalidation, redirects and the SEO plugin so they can never disagree.
 */
export type Locale = 'en' | 'ar'

type Doc = { slug?: string | null; breadcrumbs?: { url?: string | null }[] | null; action?: string | null }

const ROUTES: Record<string, (doc: Doc) => string> = {
  pages: (d) => (d.slug === 'home' ? '/' : `/${d.slug}`),
  projects: (d) => `/projects/${d.slug}`,
  areas: (d) => `/areas${d.breadcrumbs?.at(-1)?.url ?? `/${d.slug}`}`,
  developers: (d) => `/developers/${d.slug}`,
  listings: (d) => `/action/${d.action === 'rent' ? 'rent' : 'buy'}/${d.slug}`,
  posts: (d) => `/blog/${d.slug}`,
  agents: (d) => `/team/${d.slug}`,
  jobs: (d) => `/careers/${d.slug}`,
}

export const PREVIEWABLE = Object.keys(ROUTES)

export function pathFor(collection: string, doc: Doc, locale: Locale = 'en'): string | null {
  const route = ROUTES[collection]
  if (!route || !doc.slug) return null
  const path = route(doc)
  return locale === 'en' ? path : `/${locale}${path === '/' ? '' : path}`
}

/** Cache tags the landing app attaches to fetches; revalidated on publish. */
export const tagFor = {
  doc: (tenant: string | number, collection: string, slug: string) => `t:${tenant}:${collection}:${slug}`,
  collection: (tenant: string | number, collection: string) => `t:${tenant}:${collection}`,
  tenant: (tenant: string | number) => `t:${tenant}`,
}
