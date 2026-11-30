/**
 * Everything a page needs about the tenant it is rendering for. The proxy
 * rewrites every request to /<site>/<locale>/…, where <site> is the request
 * host, or `id-<tenant>` while an editor previews a draft.
 */
import { cache } from 'react'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import { compileTheme, type CompiledTheme, type ThemeTokens } from '@platform/theme'

import { find, findOne, findPage, tags } from './cms'
import type { Agent, Area, Brand, Comment, Developer, Job, Listing, Locale, Navigation, Page, Post, Project, Tenant, Testimonial, Theme } from './types'

export type Site = {
  tenant: Tenant
  locale: Locale
  draft: boolean
  brand: Brand | null
  navigation: Navigation | null
  theme: CompiledTheme
  /** Public origin of this site, for canonical URLs and structured data */
  origin: string
}

export const resolveTenant = cache(async (site: string): Promise<Tenant | null> => {
  const key = decodeURIComponent(site)
  const where = key.startsWith('id-') ? { id: { equals: key.slice(3) } } : { 'domains.domain': { equals: key } }
  const tenant = await findOne<Tenant>('tenants', { where, depth: 0 }, { locale: 'en', tags: ['tenants'], revalidate: 60 })
  return tenant?.status === 'suspended' ? null : tenant
})

function tokensFrom(theme: Theme | null): Partial<ThemeTokens> | null {
  if (!theme) return null
  return {
    brand: { hue: theme.brandHue, chroma: theme.brandChroma },
    accent: { hue: theme.accentHue, chroma: theme.accentChroma },
    ...(theme.actionHue != null && theme.actionChroma != null
      ? { action: { hue: theme.actionHue, chroma: theme.actionChroma } }
      : {}),
    neutralTint: theme.neutralTint ?? undefined,
    ...(theme.neutralHue != null ? { neutralHue: theme.neutralHue } : {}),
    mode: (theme.mode ?? undefined) as ThemeTokens['mode'],
    radius: (theme.radius ?? undefined) as ThemeTokens['radius'],
    density: (theme.density ?? undefined) as ThemeTokens['density'],
    buttonStyle: (theme.buttonStyle ?? undefined) as ThemeTokens['buttonStyle'],
    fontPairing: (theme.fontPairing ?? undefined) as ThemeTokens['fontPairing'],
  }
}

function publicOrigin(siteParam: string, tenant: Tenant) {
  const domains = tenant.domains?.map(({ domain }) => domain) ?? []
  const domain = siteParam.startsWith('id-')
    ? domains.find((candidate) => candidate !== 'localhost' && !candidate.endsWith('.localhost')) ??
      domains[0] ??
      'localhost'
    : siteParam

  return domain === 'localhost' || domain.endsWith('.localhost') ? `http://${domain}:3001` : `https://${domain}`
}

export const getSite = cache(async (siteParam: string, locale: Locale): Promise<Site> => {
  const tenant = await resolveTenant(siteParam)
  if (!tenant) notFound()
  const { isEnabled: draft } = await draftMode()
  const t = tenant.id
  const opts = (collection: string) => ({
    locale,
    draft,
    tags: [tags.collection(t, collection), tags.tenant(t)],
    revalidate: 60,
  })
  const where = { tenant: { equals: t } }

  const [brand, navigation, theme] = await Promise.all([
    findOne<Brand>('brand', { where, depth: 1 }, opts('brand')),
    findOne<Navigation>('navigation', { where, depth: 1 }, opts('navigation')),
    findOne<Theme>('themes', { where, depth: 0 }, opts('themes')),
  ])

  const origin = publicOrigin(siteParam, tenant)

  return { tenant, locale, draft, brand, navigation, theme: compileTheme(tokensFrom(theme)), origin }
})

const listOpts = (site: Site, collection: string) => ({
  locale: site.locale,
  draft: site.draft,
  tags: [tags.collection(site.tenant.id, collection), tags.tenant(site.tenant.id)],
})

export async function getProjects(site: Site, where: Record<string, unknown> = {}, limit = 100, sort = '-updatedAt') {
  return find<Project>(
    'projects',
    { where: { and: [{ tenant: { equals: site.tenant.id } }, where] }, depth: 1, limit, sort },
    listOpts(site, 'projects'),
  )
}

export async function getProject(site: Site, slug: string) {
  return findOne<Project>(
    'projects',
    { where: { and: [{ tenant: { equals: site.tenant.id } }, { slug: { equals: slug } }] }, depth: 2 },
    { ...listOpts(site, 'projects'), tags: [tags.doc(site.tenant.id, 'projects', slug), ...listOpts(site, 'projects').tags] },
  )
}

/** Properties for sale or to rent, the newest first unless a sort is given. */
export async function getListings(site: Site, action: Listing['action'], where: Record<string, unknown> = {}, sort = '-updatedAt') {
  return find<Listing>(
    'listings',
    { where: { and: [{ tenant: { equals: site.tenant.id } }, { action: { equals: action } }, where] }, depth: 1, limit: 200, sort },
    listOpts(site, 'listings'),
  )
}

/** One property for sale or to rent; a slug filed under the other action is not found. */
export async function getListing(site: Site, action: Listing['action'], slug: string) {
  return findOne<Listing>(
    'listings',
    { where: { and: [{ tenant: { equals: site.tenant.id } }, { action: { equals: action } }, { slug: { equals: slug } }] }, depth: 2 },
    { ...listOpts(site, 'listings'), tags: [tags.doc(site.tenant.id, 'listings', slug), ...listOpts(site, 'listings').tags] },
  )
}

/** The same project's title in the other script, painted on the opposite bow. */
export async function getAltTitles(site: Site, ids: number[]): Promise<Map<number, string>> {
  if (!ids.length) return new Map()
  const other: Locale = site.locale === 'en' ? 'ar' : 'en'
  const docs = await find<Pick<Project, 'id' | 'title'>>(
    'projects',
    { where: { id: { in: ids.join(',') } }, depth: 0, select: { title: true } },
    { ...listOpts(site, 'projects'), locale: other },
  )
  return new Map(docs.map((d) => [d.id, d.title]))
}

export async function getAreas(site: Site) {
  return find<Area>(
    'areas',
    { where: { tenant: { equals: site.tenant.id } }, depth: 1, sort: 'name' },
    listOpts(site, 'areas'),
  )
}

export async function getAltAreaNames(site: Site): Promise<Map<number, string>> {
  const other: Locale = site.locale === 'en' ? 'ar' : 'en'
  const docs = await find<Pick<Area, 'id' | 'name'>>(
    'areas',
    { where: { tenant: { equals: site.tenant.id } }, depth: 0, select: { name: true } },
    { ...listOpts(site, 'areas'), locale: other },
  )
  return new Map(docs.map((d) => [d.id, d.name]))
}

export async function getArea(site: Site, slug: string) {
  return findOne<Area>(
    'areas',
    { where: { and: [{ tenant: { equals: site.tenant.id } }, { slug: { equals: slug } }] }, depth: 1 },
    { ...listOpts(site, 'areas'), tags: [tags.doc(site.tenant.id, 'areas', slug), ...listOpts(site, 'areas').tags] },
  )
}

/** How many published projects each area has, keyed by area id. */
export async function getAreaProjectCounts(site: Site): Promise<Map<number, number>> {
  const docs = await find<Pick<Project, 'id' | 'area'>>(
    'projects',
    { where: { tenant: { equals: site.tenant.id } }, depth: 0, limit: 1000, select: { area: true } },
    listOpts(site, 'projects'),
  )
  const counts = new Map<number, number>()
  for (const p of docs) {
    const id = typeof p.area === 'object' ? p.area?.id : p.area
    if (id) counts.set(id, (counts.get(id) ?? 0) + 1)
  }
  return counts
}

/** Only reviews the agency has approved; the collection's read access enforces it too. */
export async function getTestimonials(site: Site, minRating = 1, limit = 6) {
  return find<Testimonial>(
    'testimonials',
    {
      where: {
        and: [{ tenant: { equals: site.tenant.id } }, { approved: { equals: true } }, { rating: { greater_than_equal: minRating } }],
      },
      depth: 1,
      limit,
      sort: '-date',
    },
    listOpts(site, 'testimonials'),
  )
}

/** Published posts, newest first. */
export async function getPosts(site: Site, where: Record<string, unknown> = {}, limit = 100) {
  return find<Post>(
    'posts',
    { where: { and: [{ tenant: { equals: site.tenant.id } }, where] }, depth: 1, limit, sort: '-publishedAt' },
    listOpts(site, 'posts'),
  )
}

export async function getPost(site: Site, slug: string) {
  return findOne<Post>(
    'posts',
    { where: { and: [{ tenant: { equals: site.tenant.id } }, { slug: { equals: slug } }] }, depth: 2 },
    { ...listOpts(site, 'posts'), tags: [tags.doc(site.tenant.id, 'posts', slug), ...listOpts(site, 'posts').tags] },
  )
}

/** Developers A–Z. The projects join is skipped: pages read projects with their own filters. */
export async function getDevelopers(site: Site) {
  return find<Developer>(
    'developers',
    { where: { tenant: { equals: site.tenant.id } }, depth: 1, sort: 'name', joins: false },
    listOpts(site, 'developers'),
  )
}

/** Published team members in the order editors set, then A–Z. */
export async function getAgents(site: Site) {
  return find<Agent>(
    'agents',
    { where: { tenant: { equals: site.tenant.id } }, depth: 1, sort: ['order', 'name'], limit: 100 },
    listOpts(site, 'agents'),
  )
}

/** Developers on the index, a page at a time. */
export const DEVELOPERS_PER_PAGE = 12
/** Four rows of three on the projects index. */
export const PROJECTS_PER_PAGE = 12

export async function getDeveloperPage(site: Site, page: number) {
  return findPage<Developer>(
    'developers',
    { where: { tenant: { equals: site.tenant.id } }, depth: 1, sort: 'name', joins: false, page, limit: DEVELOPERS_PER_PAGE },
    listOpts(site, 'developers'),
  )
}

export async function getDeveloper(site: Site, slug: string) {
  return findOne<Developer>(
    'developers',
    { where: { and: [{ tenant: { equals: site.tenant.id } }, { slug: { equals: slug } }] }, depth: 1, joins: false },
    { ...listOpts(site, 'developers'), tags: [tags.doc(site.tenant.id, 'developers', slug), ...listOpts(site, 'developers').tags] },
  )
}

/** How many published projects each developer has, keyed by developer id. */
export async function getProjectCounts(site: Site): Promise<Map<number, number>> {
  const docs = await find<Pick<Project, 'id' | 'developer'>>(
    'projects',
    { where: { tenant: { equals: site.tenant.id } }, depth: 0, limit: 1000, select: { developer: true } },
    listOpts(site, 'projects'),
  )
  const counts = new Map<number, number>()
  for (const p of docs) {
    const id = typeof p.developer === 'object' ? p.developer?.id : p.developer
    if (id) counts.set(id, (counts.get(id) ?? 0) + 1)
  }
  return counts
}

/** A post's approved comments, oldest first so a thread reads top to bottom. */
export async function getComments(site: Site, postId: number) {
  return find<Comment>(
    'comments',
    {
      where: { and: [{ tenant: { equals: site.tenant.id } }, { post: { equals: postId } }, { status: { equals: 'approved' } }] },
      depth: 0,
      limit: 500,
      sort: 'createdAt',
      select: { parent: true, authorName: true, website: true, body: true, fromTeam: true, createdAt: true },
    },
    { ...listOpts(site, 'comments'), draft: false },
  )
}

export const pageOpts = listOpts

/**
 * The campaign page selling a project, if an editor has built one. A CMS that
 * predates campaign pages rejects the query; the project page then simply has no link.
 */
export async function getCampaignFor(site: Site, projectId: number) {
  const [page] = await find<Pick<Page, 'slug' | 'title'>>(
    'pages',
    {
      where: { and: [{ tenant: { equals: site.tenant.id } }, { template: { equals: 'campaign' } }, { project: { equals: projectId } }] },
      depth: 0,
      limit: 1,
      select: { slug: true, title: true },
    },
    listOpts(site, 'pages'),
  ).catch(() => [])
  return page ?? null
}

/** Roles an editor has published and not yet marked filled. */
export async function getJobs(site: Site) {
  return find<Job>(
    'jobs',
    { where: { and: [{ tenant: { equals: site.tenant.id } }, { open: { equals: true } }] }, depth: 0, limit: 100, sort: '-updatedAt' },
    listOpts(site, 'jobs'),
  )
}

export async function getJob(site: Site, slug: string) {
  const job = await findOne<Job>(
    'jobs',
    { where: { and: [{ tenant: { equals: site.tenant.id } }, { slug: { equals: slug } }] }, depth: 0 },
    { ...listOpts(site, 'jobs'), tags: [tags.doc(site.tenant.id, 'jobs', slug), ...listOpts(site, 'jobs').tags] },
  )
  return job?.open === false ? null : job
}
