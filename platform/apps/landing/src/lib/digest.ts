import { bedrooms, planShorthand, priceLabel, quarter, rel, size } from './format'
import { url } from './seo'
import { getAreas, getProjects, type Site } from './site'
import type { Area, Developer } from './types'

/**
 * A plain, factual digest of the agency, built from the same structured
 * content as the pages so the two never disagree. Served as llms.txt and
 * given to the site's AI chat as its knowledge.
 */
export async function siteDigest(site: Site): Promise<string> {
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
  return out.join('\n') + '\n'
}
