/**
 * Flattens CMS projects into what the hull and the mooring list draw, so client
 * components receive plain serialisable props and every fact is formatted once.
 */
import { mediaURL } from '@/lib/cms'
import { bedrooms, planShorthand, priceLabel, quarter, rel, size, whatsappHref } from '@/lib/format'
import { t } from '@/lib/i18n'
import type { Site } from '@/lib/site'
import type { Area, Developer, Media, Project } from '@/lib/types'
import { localePath } from './links'

export type Fact = { label: string; value: string }
export type Picture = { src: string; width: number; height: number; alt: string }

export type ProjectView = {
  id: number
  slug: string
  href: string
  name: string
  alt: string | null
  summary: string
  paint: string | null
  island: string | null
  islandAlt: string | null
  developer: string | null
  image: Picture | null
  waHref: string | null
  heroFacts: Fact[]
  rowFacts: Fact[]
  plan: { label: string; percent: number }[]
  sizeRange: [number, number] | null
  sizeLabel: string | null
}

export function picture(media: number | Media | null | undefined, size: 'card' | 'wide' | 'thumb' = 'wide'): Picture | null {
  const m = rel<Media>(media)
  if (!m?.url) return null
  const s = m.sizes?.[size]
  const src = mediaURL(s?.url ?? m.url)!
  return { src, width: s?.width ?? m.width ?? 1600, height: s?.height ?? m.height ?? 1000, alt: m.alt ?? '' }
}

export function projectView(
  p: Project,
  site: Site,
  { altTitle, altArea }: { altTitle?: string | null; altArea?: string | null } = {},
): ProjectView {
  const d = t(site.locale)
  const area = rel<Area>(p.area)
  const developer = rel<Developer>(p.developer)
  const status = d.statuses[p.status] ?? p.status
  const beds = bedrooms(p, site.locale)
  const sz = size(p, site.locale)
  const plan = planShorthand(p.paymentPlan)
  const handover = quarter(p.handover, site.locale)

  const heroFacts: Fact[] = [
    { label: d.status, value: status },
    { label: d.price, value: priceLabel(p, site.locale) },
    ...(beds ? [{ label: d.bedrooms, value: beds }] : []),
    ...(area ? [{ label: d.island, value: area.name }] : []),
    ...(p.exclusive ? [{ label: d.mandate, value: d.exclusive }] : sz ? [{ label: d.size, value: sz }] : []),
  ]

  // Size and payment plan are drawn on shared rulers, so they are not repeated as text here.
  const rowFacts: Fact[] = [
    ...(area ? [{ label: d.island, value: area.name }] : []),
    { label: d.status, value: status },
    ...(beds ? [{ label: d.bedrooms, value: beds }] : []),
    { label: handover ? d.handover : d.price, value: handover ?? priceLabel(p, site.locale) },
  ]

  return {
    id: p.id,
    slug: p.slug!,
    href: localePath(`/projects/${p.slug}`, site.locale),
    name: p.title,
    alt: altTitle && altTitle !== p.title ? altTitle : null,
    summary: p.summary,
    paint: area?.paint ?? null,
    island: area?.name ?? null,
    islandAlt: altArea ?? null,
    developer: developer?.name ?? null,
    image: picture(p.cover),
    waHref: whatsappHref(site.brand?.whatsapp, `${d.whatsapp}: ${p.title}`),
    heroFacts,
    rowFacts,
    plan: (p.paymentPlan ?? []).map((m) => ({ label: m.label, percent: m.percent })),
    sizeRange: p.sizeFrom ? [p.sizeFrom, p.sizeTo ?? p.sizeFrom] : null,
    sizeLabel: sz,
  }
}
