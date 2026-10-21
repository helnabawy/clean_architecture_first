import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Advisor } from '@/components/Advisor'
import { Entry } from '@/components/Entry'
import { Footer } from '@/components/Footer'
import { Gallery } from '@/components/Gallery'
import { PhoneIcon, WhatsAppIcon } from '@/components/icons'
import { JsonLd } from '@/components/JsonLd'
import { localePath } from '@/components/links'
import { Masthead } from '@/components/Masthead'
import { RichText } from '@/components/RichText'
import { listingView, picture, type Fact } from '@/components/view'
import { mediaURL } from '@/lib/cms'
import { rel, whatsappHref } from '@/lib/format'
import { t } from '@/lib/i18n'
import { breadcrumbs, metadata as buildMetadata, url } from '@/lib/seo'
import { getListing, getSite, type Site } from '@/lib/site'
import type { Agent, Area, Listing, Locale, Media, Project } from '@/lib/types'

type Action = Listing['action']
type Params = Promise<{ site: string; locale: Locale; action: string; slug: string }>

const isAction = (v: string): v is Action => v === 'buy' || v === 'rent'

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { site: s, locale, action, slug } = await params
  if (!isAction(action)) notFound()
  const site = await getSite(s, locale)
  const l = await getListing(site, action, slug)
  if (!l) return {}
  return buildMetadata(site, `/action/${action}/${slug}`, l.meta, { title: l.title, description: l.summary, image: l.cover })
}

/** One property for sale or to rent: the card's facts in full, its photographs and an enquiry. */
export default async function ListingPage({ params }: { params: Params }) {
  const { site: s, locale, action, slug } = await params
  if (!isAction(action)) notFound()
  const site = await getSite(s, locale)
  const l = await getListing(site, action, slug)
  if (!l) notFound()

  const d = t(locale)
  const ld = d.listings
  const view = listingView(l, site)
  const area = rel<Area>(l.area)
  const project = rel<Project>(l.project)
  const agent = rel<Agent>(l.agent)
  const agentPhoto = picture(agent?.photo, 'thumb')
  const agentWa = whatsappHref(agent?.whatsapp, `${d.whatsapp}: ${l.title}`)
  const path = `/action/${action}/${l.slug}`

  // The card's row holds price, bedrooms and size; the sheet adds everything else.
  const facts: Fact[] = [
    { label: ld.type, value: ld.types[l.type] ?? l.type },
    ...view.row,
    ...(l.bathrooms != null ? [{ label: ld.bathrooms, value: String(l.bathrooms) }] : []),
    ...(l.furnishing ? [{ label: ld.furnishing, value: ld.furnishings[l.furnishing] ?? l.furnishing }] : []),
    ...(area ? [{ label: ld.area, value: area.name }] : []),
    ...(project ? [{ label: ld.project, value: project.title }] : []),
  ]
  const gallery = [l.cover, ...(l.gallery ?? [])].map((m) => picture(m)).filter(Boolean).slice(1)

  const trail = [
    { name: d.home, path: '/' },
    { name: ld[action], path: `/action/${action}` },
    { name: l.title, path },
  ]

  return (
    <>
      <Masthead site={site} altPath={path} />
      <main id="main">
        <section className="feature feature--project" aria-labelledby="listing-title">
          <figure className="feature__plate">
            {view.image && (
              <Image src={view.image.src} width={view.image.width} height={view.image.height} alt={view.image.alt || l.title} sizes="(max-width: 900px) 100vw, 58vw" priority />
            )}
            <figcaption>
              {l.title} · {ld.photo}
            </figcaption>
          </figure>

          <div className="feature__entry">
            <div className="feature__body">
              <nav className="crumbs" aria-label="Breadcrumb">
                <ol>
                  {trail.map((c, i) => (
                    <li key={c.path}>
                      {i < trail.length - 1 ? <Link href={localePath(c.path, locale)}>{c.name}</Link> : <span aria-current="page">{c.name}</span>}
                    </li>
                  ))}
                </ol>
              </nav>
              <h1 id="listing-title" className="feature__name display">
                {l.title}
              </h1>
              <p className="feature__meta">{[view.badge, view.developer, view.island].filter(Boolean).join(' · ')}</p>
              {l.summary && <p className="feature__summary">{l.summary}</p>}
              <Entry facts={view.row} />
            </div>
            <div className="feature__foot">
              <div className="feature__actions">
                <a className="btn btn--action" href="#advisor">
                  {ld.enquire}
                </a>
                {view.waHref && (
                  <a className="btn btn--line" href={view.waHref} target="_blank" rel="noopener">
                    <WhatsAppIcon />
                    {d.whatsappShort}
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        <div className="section">
          <div className="wrap deck">
            <div className="deck__main">
              {l.description && (
                <section aria-labelledby="about-title">
                  <h2 id="about-title" className="deck__title display">
                    {ld.about}
                  </h2>
                  <RichText value={l.description} />
                </section>
              )}

              {gallery.length > 0 && (
                <section aria-labelledby={gallery.length > 1 ? 'gallery-title' : undefined} aria-label={gallery.length > 1 ? undefined : d.gallery}>
                  {gallery.length > 1 && (
                    <h2 id="gallery-title" className="deck__title display">
                      {d.gallery}
                    </h2>
                  )}
                  <Gallery
                    images={gallery.map((g) => ({ ...g!, alt: g!.alt || l.title }))}
                    labels={{ ...d.viewer, close: d.close }}
                    sizes="(max-width: 900px) 100vw, 40vw"
                  />
                </section>
              )}

              {agent && (
                <section aria-labelledby="agent-title">
                  <h2 id="agent-title" className="deck__title display">
                    {ld.agent}
                  </h2>
                  <div className="agent">
                    {agentPhoto && <Image src={agentPhoto.src} width={agentPhoto.width} height={agentPhoto.height} alt={agentPhoto.alt || agent.name} sizes="96px" />}
                    <div>
                      <p className="agent__name">{agent.name}</p>
                      {agent.jobTitle && <p className="agent__role">{agent.jobTitle}</p>}
                      {agent.licenseNumber && (
                        <p className="agent__role">
                          {ld.licence} {agent.licenseNumber}
                        </p>
                      )}
                      <div className="row">
                        {agentWa && (
                          <a className="btn btn--line btn--small" href={agentWa} target="_blank" rel="noopener">
                            <WhatsAppIcon />
                            {d.whatsappShort}
                          </a>
                        )}
                        {agent.phone && (
                          <a className="btn btn--line btn--small" href={`tel:${agent.phone}`}>
                            <PhoneIcon />
                            <span dir="ltr">{agent.phone}</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </section>
              )}
            </div>

            <aside className="sheet" aria-label={l.title}>
              <p className="sheet__title display">{l.title}</p>
              <Entry facts={facts} />
              {l.permitNumber && (
                <dl className="sheet__permit">
                  <dt className="label">{d.permit}</dt>
                  <dd dir="ltr">{l.permitNumber}</dd>
                </dl>
              )}
              <div className="sheet__actions">
                {view.waHref && (
                  <a className="btn btn--action" href={view.waHref} target="_blank" rel="noopener">
                    <WhatsAppIcon />
                    {d.whatsapp}
                  </a>
                )}
                {site.brand?.phone && (
                  <a className="btn btn--line" href={`tel:${site.brand.phone}`}>
                    <PhoneIcon />
                    <span dir="ltr">{site.brand.phone}</span>
                  </a>
                )}
              </div>
            </aside>
          </div>
        </div>

        <Advisor
          site={site}
          heading={d.advisorAbout(l.title)}
          intro={ld.advisorIntro}
          intent="listing-enquiry"
          // Leads link to projects only, so a listing inside one files its enquiry there.
          project={{ slug: project?.slug ?? '', name: l.title }}
        />
      </main>
      <Footer site={site} />
      <JsonLd data={[listingSchema(site, l, path), breadcrumbs(site, trail)]} />
    </>
  )
}

function listingSchema(site: Site, l: Listing, path: string) {
  const area = rel<Area>(l.area)
  const cover = rel<Media>(l.cover)
  return {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    '@id': `${url(site, path)}#listing`,
    name: l.title,
    description: l.summary ?? undefined,
    url: url(site, path),
    image: cover?.url ? [mediaURL(cover.url)] : undefined,
    datePosted: l.createdAt,
    offers: {
      '@type': 'Offer',
      businessFunction: l.action === 'rent' ? 'https://purl.org/goodrelations/v1#LeaseOut' : 'https://purl.org/goodrelations/v1#Sell',
      priceCurrency: 'AED',
      price: l.price,
      seller: { '@id': `${site.origin}/#organization` },
    },
    contentLocation: {
      '@type': 'Place',
      name: area?.name,
      address: { '@type': 'PostalAddress', addressLocality: area?.name, addressRegion: 'Abu Dhabi', addressCountry: 'AE' },
      geo: l.geo?.lat && l.geo.lng ? { '@type': 'GeoCoordinates', latitude: l.geo.lat, longitude: l.geo.lng } : undefined,
    },
    identifier: l.permitNumber ? { '@type': 'PropertyValue', name: 'Permit number', value: l.permitNumber } : undefined,
    floorSize: l.size ? { '@type': 'QuantitativeValue', value: l.size, unitCode: 'FTK' } : undefined,
  }
}
