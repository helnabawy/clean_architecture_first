/**
 * Flattens CMS projects into what the catalogue draws, so client components
 * receive plain serialisable props and every fact is formatted once.
 */
import { mediaURL } from '@/lib/cms'
import { bedrooms, number, planShorthand, price, priceLabel, quarter, rel, size, whatsappHref } from '@/lib/format'
import { t } from '@/lib/i18n'
import type { Site } from '@/lib/site'
import type { Area, Developer, Listing, Media, Post, Project } from '@/lib/types'
import { localePath } from './links'

export type Fact = { label: string; value: string }
export type Picture = {
  src: string
  width: number
  height: number
  alt: string
  /** Hosted outside the CMS, so served as-is rather than through the image optimiser */
  remote?: boolean
  /** The uploaded original, for viewing at full resolution */
  full?: { src: string; width: number; height: number }
}

export type ProjectView = {
  id: number
  slug: string
  href: string
  name: string
  alt: string | null
  summary: string
  island: string | null
  developer: string | null
  image: Picture | null
  waHref: string | null
  /** The four facts of a catalogue entry */
  entry: Fact[]
  /** The facts of an index row */
  row: Fact[]
  /** Short labels a card prints as tags: the exclusive mandate first, then the property types */
  tags: string[]
}

export function picture(media: number | Media | null | undefined, size: 'card' | 'wide' | 'thumb' = 'wide'): Picture | null {
  const m = rel<Media>(media)
  if (!m?.url) return null
  const s = m.sizes?.[size]
  const src = mediaURL(s?.url ?? m.url)!
  const width = m.width ?? 1600
  const height = m.height ?? 1000
  return { src, width: s?.width ?? width, height: s?.height ?? height, alt: m.alt ?? '', full: { src: mediaURL(m.url)!, width, height } }
}

/** A post's cover: the uploaded image when there is one, else the pasted image URL. */
export function postCover(p: Post, size: 'card' | 'wide' = 'wide'): Picture | null {
  const uploaded = picture(p.cover, size)
  if (uploaded) return { ...uploaded, alt: uploaded.alt || (p.coverAlt ?? '') }
  if (!p.coverUrl) return null
  // The source's dimensions are unknown; CSS crops cards and lets the article cover keep its own ratio.
  return { src: p.coverUrl, width: 1600, height: 1000, alt: p.coverAlt ?? '', remote: true }
}

export function projectView(p: Project, site: Site, { altTitle }: { altTitle?: string | null } = {}): ProjectView {
  const d = t(site.locale)
  const area = rel<Area>(p.area)
  const developer = rel<Developer>(p.developer)
  const status = d.statuses[p.status] ?? p.status
  const beds = bedrooms(p, site.locale)
  const sz = size(p, site.locale)
  const plan = planShorthand(p.paymentPlan)
  const planSpaced = planShorthand(p.paymentPlan, ' / ')
  const handover = quarter(p.handover, site.locale)

  const entry: Fact[] = [
    { label: d.status, value: status },
    { label: d.price, value: priceLabel(p, site.locale) },
    ...(beds ? [{ label: d.bedrooms, value: beds }] : []),
    ...(plan ? [{ label: d.plan, value: planSpaced! }] : handover ? [{ label: d.handover, value: handover }] : []),
  ]

  const row: Fact[] = [
    { label: d.status, value: status },
    ...(beds ? [{ label: d.bedrooms, value: beds }] : []),
    { label: sz ? d.size : d.price, value: sz ?? priceLabel(p, site.locale) },
    ...(plan ? [{ label: d.plan, value: plan }] : handover ? [{ label: d.handover, value: handover }] : []),
  ]

  return {
    id: p.id,
    slug: p.slug!,
    href: localePath(`/projects/${p.slug}`, site.locale),
    name: p.title,
    alt: altTitle && altTitle !== p.title ? altTitle : null,
    summary: p.summary,
    island: area?.name ?? null,
    developer: developer?.name ?? null,
    image: picture(p.cover),
    waHref: whatsappHref(site.brand?.whatsapp, `${d.whatsapp}: ${p.title}`),
    entry,
    row,
    tags: [...(p.exclusive ? [d.exclusive] : []), ...(p.propertyTypes ?? []).map((v) => d.listings.types[v] ?? v)],
  }
}

/** A property for sale or to rent, in the card's shape, linking to its own page. */
export type ListingView = Omit<ProjectView, 'alt' | 'entry' | 'tags'> & { badge: string | null }

export function listingView(l: Listing, site: Site): ListingView {
  const d = t(site.locale)
  const area = rel<Area>(l.area)
  const amount = price(l.price, 'AED', site.locale)
  const period = l.action === 'rent' ? (l.rentPeriod === 'monthly' ? d.listings.perMonth : d.listings.perYear) : null
  const beds = l.bedrooms == null ? null : l.bedrooms === 0 ? d.studio : String(l.bedrooms)

  const row: Fact[] = [
    { label: d.price, value: period ? `${amount} ${period}` : amount },
    ...(beds ? [{ label: d.bedrooms, value: beds }] : []),
    ...(l.size ? [{ label: d.size, value: `${number(l.size, site.locale)} ${d.sqft}` }] : []),
  ]

  return {
    id: l.id,
    slug: l.slug,
    href: localePath(`/action/${l.action}/${l.slug}`, site.locale),
    name: l.title,
    summary: l.summary ?? '',
    island: area?.name ?? null,
    developer: d.listings.types[l.type] ?? l.type,
    image: picture(l.cover),
    waHref: whatsappHref(site.brand?.whatsapp, `${d.whatsapp}: ${l.title}`),
    badge: l.availability && l.availability !== 'available' ? (d.listings.availability[l.availability] ?? null) : null,
    row,
  }
}
