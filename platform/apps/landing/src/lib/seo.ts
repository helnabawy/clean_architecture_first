import type { Metadata } from 'next'

import { mediaURL } from './cms'
import { bedrooms, rel } from './format'
import type { Site } from './site'
import type { Area, Developer, Job, Media, Post, Project } from './types'

/** Public URL of a path in a locale (English unprefixed, Arabic under /ar). */
export function url(site: Site, path: string, locale = site.locale) {
  const p = locale === 'en' ? path : path === '/' ? '/ar' : `/ar${path}`
  return `${site.origin}${p}`
}

export function alternates(site: Site, path: string): Metadata['alternates'] {
  const locales = site.tenant.enabledLocales ?? ['en']
  return {
    canonical: url(site, path),
    languages: {
      ...Object.fromEntries(locales.map((l) => [l, url(site, path, l)])),
      'x-default': url(site, path, (site.tenant.defaultLocale as 'en' | 'ar') ?? 'en'),
    },
  }
}

type Meta = { title?: string | null; description?: string | null; image?: number | Media | null } | null | undefined

export function metadata(site: Site, path: string, meta: Meta, fallback: { title: string; description?: string | null; image?: number | Media | null }): Metadata {
  const brandName = site.brand?.siteName ?? site.tenant.name
  const title = meta?.title || (fallback.title === brandName ? brandName : `${fallback.title} | ${brandName}`)
  const description = meta?.description || fallback.description || site.brand?.description || undefined
  const img = rel<Media>(meta?.image) ?? rel<Media>(fallback.image)
  const og = img ? mediaURL(img.sizes?.og?.url ?? img.url) : null
  const indexable = site.tenant.crawlers?.indexable !== false && !site.draft
  return {
    title,
    description,
    alternates: alternates(site, path),
    robots: indexable ? undefined : { index: false, follow: false },
    openGraph: {
      title,
      description,
      url: url(site, path),
      siteName: brandName,
      locale: site.locale === 'ar' ? 'ar_AE' : 'en_AE',
      type: 'website',
      ...(og ? { images: [{ url: og, width: 1200, height: 630, alt: img?.alt ?? '' }] } : {}),
    },
    twitter: { card: og ? 'summary_large_image' : 'summary', title, description },
  }
}

/** The agency as an entity: name, office, contacts and profiles, stated once. */
export function organization(site: Site) {
  const b = site.brand
  const logo = rel<Media>(b?.logo)
  return {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    '@id': `${site.origin}/#organization`,
    name: b?.siteName ?? site.tenant.name,
    legalName: b?.legalName ?? undefined,
    description: b?.description ?? undefined,
    url: site.origin,
    logo: logo?.url ? mediaURL(logo.url) : undefined,
    telephone: b?.phone ?? undefined,
    email: b?.email ?? undefined,
    foundingDate: b?.foundingYear ? String(b.foundingYear) : undefined,
    address: b?.address
      ? { '@type': 'PostalAddress', streetAddress: b.address, addressLocality: 'Abu Dhabi', addressCountry: 'AE' }
      : undefined,
    geo: b?.geo?.lat && b.geo.lng ? { '@type': 'GeoCoordinates', latitude: b.geo.lat, longitude: b.geo.lng } : undefined,
    openingHours: b?.openingHours ?? undefined,
    sameAs: [...(b?.socials ?? []).map((s) => s.url), ...(b?.sameAs ?? []).map((s) => s.url)],
    areaServed: { '@type': 'City', name: 'Abu Dhabi' },
  }
}

export function breadcrumbs(site: Site, trail: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: url(site, c.path) })),
  }
}

export function postSchema(site: Site, p: Post) {
  const cover = rel<Media>(p.cover)
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: p.title,
    description: p.excerpt ?? undefined,
    url: url(site, `/blog/${p.slug}`),
    inLanguage: site.locale,
    ...(p.publishedAt ? { datePublished: p.publishedAt } : {}),
    dateModified: p.updatedAt,
    ...(cover?.url ? { image: mediaURL(cover.url) } : p.coverUrl ? { image: p.coverUrl } : {}),
    publisher: { '@id': `${site.origin}/#organization` },
    ...(p.sources?.length ? { citation: p.sources.map((s) => s.url) } : {}),
  }
}

export function projectSchema(site: Site, p: Project) {
  const area = rel<Area>(p.area)
  const dev = rel<Developer>(p.developer)
  const cover = rel<Media>(p.cover)
  const apartments = p.propertyTypes?.some((t) => t === 'apartment' || t === 'penthouse')
  return {
    '@context': 'https://schema.org',
    '@type': apartments ? 'ApartmentComplex' : 'Residence',
    '@id': `${url(site, `/projects/${p.slug}`)}#project`,
    name: p.title,
    description: p.summary,
    url: url(site, `/projects/${p.slug}`),
    image: cover?.url ? [mediaURL(cover.url)] : undefined,
    address: {
      '@type': 'PostalAddress',
      addressLocality: area?.name,
      addressRegion: 'Abu Dhabi',
      addressCountry: 'AE',
    },
    geo: p.geo?.lat && p.geo.lng ? { '@type': 'GeoCoordinates', latitude: p.geo.lat, longitude: p.geo.lng } : undefined,
    numberOfBedrooms: bedrooms(p, 'en') ?? undefined,
    floorSize: p.sizeFrom ? { '@type': 'QuantitativeValue', minValue: p.sizeFrom, maxValue: p.sizeTo ?? undefined, unitCode: 'FTK' } : undefined,
    amenityFeature: p.amenities?.map((a) => ({ '@type': 'LocationFeatureSpecification', name: a.replace(/-/g, ' '), value: true })),
    containedInPlace: area ? { '@type': 'Place', name: area.name } : undefined,
    ...(p.priceFrom && !p.priceOnRequest
      ? {
          offers: unitOffers(site, p) ?? {
            '@type': 'Offer',
            priceCurrency: p.currency ?? 'AED',
            price: p.priceFrom,
            availability: 'https://schema.org/InStock',
            seller: { '@id': `${site.origin}/#organization` },
          },
        }
      : {}),
    brand: dev ? { '@type': 'Organization', name: dev.name, url: dev.website ?? undefined } : undefined,
    identifier: p.permitNumber ? { '@type': 'PropertyValue', name: 'Permit number', value: p.permitNumber } : undefined,
  }
}

/** A release with priced unit types reads as one offer per range, from the cheapest type to the dearest. */
function unitOffers(site: Site, p: Project) {
  const prices = (p.unitTypes ?? []).map((u) => u.priceFrom).filter((n): n is number => Boolean(n))
  if (prices.length < 2) return null
  const count = (p.unitTypes ?? []).reduce((acc, u) => acc + (u.totalUnits ?? 0), 0)
  return {
    '@type': 'AggregateOffer',
    priceCurrency: p.currency ?? 'AED',
    lowPrice: Math.min(...prices),
    highPrice: Math.max(...prices),
    ...(count ? { offerCount: count } : {}),
    availability: 'https://schema.org/PreOrder',
    seller: { '@id': `${site.origin}/#organization` },
  }
}

export function developerSchema(site: Site, d: Developer) {
  const logo = rel<Media>(d.logo)
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${url(site, `/developers/${d.slug}`)}#organization`,
    name: d.name,
    description: d.summary ?? undefined,
    url: d.website ?? url(site, `/developers/${d.slug}`),
    logo: logo?.url ? mediaURL(logo.url) : undefined,
    foundingDate: d.founded ? String(d.founded) : undefined,
    address: d.headquarters ? { '@type': 'PostalAddress', addressLocality: d.headquarters } : undefined,
    sameAs: d.sameAs?.length ? d.sameAs.map((s) => s.url) : undefined,
  }
}

export function areaSchema(site: Site, a: Area) {
  const cover = rel<Media>(a.cover)
  return {
    '@context': 'https://schema.org',
    '@type': 'Place',
    '@id': `${url(site, `/areas/${a.slug}`)}#place`,
    name: a.name,
    description: a.summary,
    url: url(site, `/areas/${a.slug}`),
    image: cover?.url ? mediaURL(cover.url) : undefined,
    geo: a.geo?.lat && a.geo.lng ? { '@type': 'GeoCoordinates', latitude: a.geo.lat, longitude: a.geo.lng } : undefined,
  }
}

export function faqSchema(faqs: { question: string; answer: string }[] | null | undefined) {
  if (!faqs?.length) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
  }
}

const EMPLOYMENT: Record<string, string> = { 'full-time': 'FULL_TIME', 'part-time': 'PART_TIME', contract: 'CONTRACTOR' }

/** A role as a JobPosting, so it can appear in job search. The employer is the agency's own entity. */
export function jobSchema(site: Site, j: Job) {
  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: j.title,
    description: j.summary || j.title,
    url: url(site, `/careers/${j.slug}`),
    datePosted: j.publishedAt ?? j.createdAt,
    employmentType: EMPLOYMENT[j.employment] ?? 'FULL_TIME',
    directApply: true,
    hiringOrganization: { '@id': `${site.origin}/#organization` },
    ...(j.workplace === 'remote' ? { jobLocationType: 'TELECOMMUTE' } : {}),
    jobLocation: (j.locations ?? []).map((l) => ({
      '@type': 'Place',
      address: { '@type': 'PostalAddress', addressLocality: l, addressCountry: 'AE' },
    })),
  }
}
