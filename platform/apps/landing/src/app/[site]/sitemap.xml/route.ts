import { find, tags } from '@/lib/cms'
import { url } from '@/lib/seo'
import { getSite } from '@/lib/site'
import type { Developer, Job, Listing, Locale, Page, Post, Project } from '@/lib/types'

export const dynamic = 'force-dynamic'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

/** Every public URL in every enabled locale, each with its hreflang siblings. */
export async function GET(_: Request, { params }: { params: Promise<{ site: string }> }) {
  const site = await getSite((await params).site, 'en')
  const t = site.tenant.id
  const opts = (c: string) => ({ locale: 'en' as Locale, tags: [tags.collection(t, c), tags.tenant(t)] })
  const where = { tenant: { equals: t } }
  const [pages, projects, developers, posts, listings, jobs] = await Promise.all([
    find<Page>('pages', { where, depth: 0, select: { slug: true, updatedAt: true } }, opts('pages')),
    find<Project>('projects', { where, depth: 0, select: { slug: true, updatedAt: true } }, opts('projects')),
    find<Developer>('developers', { where, depth: 0, joins: false, select: { slug: true, updatedAt: true }, sort: '-updatedAt' }, opts('developers')),
    find<Post>('posts', { where, depth: 0, select: { slug: true, updatedAt: true }, sort: '-updatedAt' }, opts('posts')),
    find<Listing>('listings', { where, depth: 0, select: { slug: true, action: true, updatedAt: true }, sort: '-updatedAt' }, opts('listings')),
    find<Job>('jobs', { where: { and: [where, { open: { equals: true } }] }, depth: 0, select: { slug: true, updatedAt: true }, sort: '-updatedAt' }, opts('jobs')),
  ])
  const entries = [
    // The `blog` and `developers` pages are their indexes' copy; the indexes themselves are listed below.
    ...pages.filter((p) => p.slug !== 'blog' && p.slug !== 'developers').map((p) => ({ path: p.slug === 'home' ? '/' : `/${p.slug}`, updated: p.updatedAt })),
    { path: '/projects', updated: projects[0]?.updatedAt },
    { path: '/action/buy', updated: listings.find((l) => l.action === 'buy')?.updatedAt },
    { path: '/action/rent', updated: listings.find((l) => l.action === 'rent')?.updatedAt },
    ...listings.map((l) => ({ path: `/action/${l.action}/${l.slug}`, updated: l.updatedAt })),
    ...projects.map((p) => ({ path: `/projects/${p.slug}`, updated: p.updatedAt })),
    ...(developers.length ? [{ path: '/developers', updated: developers[0]!.updatedAt }] : []),
    ...developers.map((d) => ({ path: `/developers/${d.slug}`, updated: d.updatedAt })),
    ...(posts.length ? [{ path: '/blog', updated: posts[0]!.updatedAt }] : []),
    ...posts.map((p) => ({ path: `/blog/${p.slug}`, updated: p.updatedAt })),
    ...jobs.map((j) => ({ path: `/careers/${j.slug}`, updated: j.updatedAt })),
  ]
  const locales = (site.tenant.enabledLocales ?? ['en']) as Locale[]
  const body = entries
    .flatMap((e) =>
      locales.map(
        (l) => `  <url>
    <loc>${esc(url(site, e.path, l))}</loc>${e.updated ? `\n    <lastmod>${e.updated}</lastmod>` : ''}
${locales.map((alt) => `    <xhtml:link rel="alternate" hreflang="${alt}" href="${esc(url(site, e.path, alt))}"/>`).join('\n')}
  </url>`,
      ),
    )
    .join('\n')
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${body}
</urlset>
`
  return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8' } })
}
