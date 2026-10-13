import { find, tags } from '@/lib/cms'
import { url } from '@/lib/seo'
import { getSite } from '@/lib/site'
import type { Locale, Page, Project } from '@/lib/types'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

/** Every public URL in every enabled locale, each with its hreflang siblings. */
export async function GET(_: Request, { params }: { params: Promise<{ site: string }> }) {
  const site = await getSite((await params).site, 'en')
  const t = site.tenant.id
  const opts = (c: string) => ({ locale: 'en' as Locale, tags: [tags.collection(t, c), tags.tenant(t)] })
  const where = { tenant: { equals: t } }
  const [pages, projects] = await Promise.all([
    find<Page>('pages', { where, depth: 0, select: { slug: true, updatedAt: true } }, opts('pages')),
    find<Project>('projects', { where, depth: 0, select: { slug: true, updatedAt: true } }, opts('projects')),
  ])
  const entries = [
    ...pages.map((p) => ({ path: p.slug === 'home' ? '/' : `/${p.slug}`, updated: p.updatedAt })),
    { path: '/projects', updated: projects[0]?.updatedAt },
    ...projects.map((p) => ({ path: `/projects/${p.slug}`, updated: p.updatedAt })),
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
