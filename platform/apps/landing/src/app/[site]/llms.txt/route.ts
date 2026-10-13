import { bedrooms, planShorthand, priceLabel, quarter, rel, size } from '@/lib/format'
import { url } from '@/lib/seo'
import { getAreas, getProjects, getSite } from '@/lib/site'
import type { Area, Developer } from '@/lib/types'

/**
 * llms.txt: a plain, factual digest of the agency for AI assistants, built
 * from the same structured content as the pages so the two never disagree.
 */
export async function GET(_: Request, { params }: { params: Promise<{ site: string }> }) {
  const site = await getSite((await params).site, 'en')
  const [projects, areas] = await Promise.all([getProjects(site), getAreas(site)])
  const b = site.brand
  const out: string[] = [`# ${b?.siteName ?? site.tenant.name}`, '']
  if (b?.description) out.push(`> ${b.description}`, '')
  const facts = (b?.facts ?? []).map((f) => `- ${f.label}: ${f.value}${f.asOf ? ` (as of ${f.asOf.slice(0, 7)})` : ''}`)
  if (facts.length) out.push('## Company facts', ...facts, '')
  const contact = [
    b?.phone && `- Phone: ${b.phone}`,
    b?.whatsapp && `- WhatsApp: https://wa.me/${b.whatsapp.replace(/\D/g, '')}`,
    b?.email && `- Email: ${b.email}`,
    b?.address && `- Office: ${b.address}`,
  ].filter(Boolean) as string[]
  if (contact.length) out.push('## Contact', ...contact, '')

  out.push('## Projects', '')
  for (const p of projects) {
    const area = rel<Area>(p.area)
    const dev = rel<Developer>(p.developer)
    const facts = [
      `status ${p.status}`,
      `price ${priceLabel(p, 'en').toLowerCase()}`,
      bedrooms(p, 'en') && `${bedrooms(p, 'en')} bedrooms`,
      size(p, 'en'),
      quarter(p.handover, 'en') && `handover ${quarter(p.handover, 'en')}`,
      planShorthand(p.paymentPlan) && `payment plan ${planShorthand(p.paymentPlan)}`,
      p.permitNumber && `permit ${p.permitNumber}`,
    ].filter(Boolean)
    out.push(
      `- [${p.title}](${url(site, `/projects/${p.slug}`, 'en')}): ${p.summary}`,
      `  ${[area?.name, dev?.name].filter(Boolean).join(', ')}; ${facts.join('; ')}.`,
    )
  }
  if (areas.length) {
    out.push('', '## Areas', '')
    for (const a of areas) out.push(`- ${a.name}: ${a.summary}`)
  }
  out.push('', '## Optional', '', `- [Projects index](${url(site, '/projects', 'en')})`, `- [Sitemap](${site.origin}/sitemap.xml)`)
  return new Response(out.join('\n') + '\n', { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
