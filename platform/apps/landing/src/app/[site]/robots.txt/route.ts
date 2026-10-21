import { getSite } from '@/lib/site'

export const dynamic = 'force-dynamic'

/** Per-tenant crawl policy, including which AI crawlers may read the site. */
export async function GET(_: Request, { params }: { params: Promise<{ site: string }> }) {
  const site = await getSite((await params).site, 'en')
  const lines: string[] = []
  // Staging and per-PR previews must never be indexed, whatever the tenant allows.
  if (site.tenant.crawlers?.indexable === false || (process.env.APP_ENV ?? process.env.VERCEL_ENV) !== 'production') {
    lines.push('User-agent: *', 'Disallow: /')
  } else {
    for (const bot of site.tenant.crawlers?.blockedAiBots ?? []) lines.push(`User-agent: ${bot}`, 'Disallow: /', '')
    lines.push('User-agent: *', 'Allow: /', 'Disallow: /api/', '', `Sitemap: ${site.origin}/sitemap.xml`)
  }
  return new Response(lines.join('\n') + '\n', { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
