import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Advisor } from '@/components/Advisor'
import { Catalogue } from '@/components/Catalogue'
import { Entry } from '@/components/Entry'
import { Footer } from '@/components/Footer'
import { Gallery } from '@/components/Gallery'
import { DownloadIcon, PhoneIcon, WhatsAppIcon } from '@/components/icons'
import { JsonLd } from '@/components/JsonLd'
import { localePath } from '@/components/links'
import { Masthead } from '@/components/Masthead'
import { RichText } from '@/components/RichText'
import { picture, projectView } from '@/components/view'
import { brochureHref } from '@/lib/cms'
import { planShorthand, quarter, rel, size, whatsappHref } from '@/lib/format'
import { t } from '@/lib/i18n'
import { breadcrumbs, faqSchema, metadata as buildMetadata, projectSchema } from '@/lib/seo'
import { getCampaignFor, getProject, getProjects, getSite } from '@/lib/site'
import type { Area, Developer, Locale, Media } from '@/lib/types'

type Params = Promise<{ site: string; locale: Locale; slug: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { site: s, locale, slug } = await params
  const site = await getSite(s, locale)
  const p = await getProject(site, slug)
  if (!p) return {}
  return buildMetadata(site, `/projects/${slug}`, p.meta, { title: p.title, description: p.summary, image: p.cover })
}

export default async function ProjectPage({ params }: { params: Params }) {
  const { site: s, locale, slug } = await params
  const site = await getSite(s, locale)
  const p = await getProject(site, slug)
  if (!p) notFound()

  const d = t(locale)
  const area = rel<Area>(p.area)
  const developer = rel<Developer>(p.developer)
  const campaign = await getCampaignFor(site, p.id)
  const siblings = area ? await getProjects(site, { and: [{ area: { equals: area.id } }, { id: { not_equals: p.id } }] }, 4) : []
  const view = projectView(p, site)
  const entry = view.entry.map((fact) =>
    fact.label === d.price ? { ...fact, value: d.onRequest } : fact,
  )
  const wa = whatsappHref(site.brand?.whatsapp, `${d.whatsapp}: ${p.title}`)
  const brochure = brochureHref(p)

  // The full entry: everything the hero's four facts leave out.
  const more = [
    ...(size(p, locale) ? [{ label: d.size, value: size(p, locale)! }] : []),
    ...(quarter(p.handover, locale) ? [{ label: d.handover, value: quarter(p.handover, locale)! }] : []),
    ...(developer ? [{ label: d.developer, value: developer.name }] : []),
  ]

  const plan = p.paymentPlan ?? []
  const nearby = p.nearby ?? []
  const longest = Math.max(...nearby.map((n) => n.minutes), 1)
  const gallery = [p.cover, ...(p.gallery ?? [])].map((m) => picture(m)).filter(Boolean).slice(1)
  const related = siblings.map((x) => projectView(x, site))

  const trail = [
    { name: d.home, path: '/' },
    { name: d.projects, path: '/projects' },
    { name: p.title, path: `/projects/${p.slug}` },
  ]

  return (
    <>
      <Masthead site={site} altPath={`/projects/${p.slug}`} />
      <main id="main">
        <section className="feature feature--project" aria-labelledby="project-title">
          <figure className="feature__plate">
            {view.image && (
              <Image src={view.image.src} width={view.image.width} height={view.image.height} alt={view.image.alt} sizes="(max-width: 900px) 100vw, 58vw" priority />
            )}
            <figcaption>
              {p.title} · {d.photo}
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
              <h1 id="project-title" className="feature__name display">
                {p.title}
              </h1>
              <p className="feature__meta">{[view.island, view.developer].filter(Boolean).join(' · ')}</p>
              <p className="feature__summary">{p.summary}</p>
              <Entry facts={entry} />
            </div>
            <div className="feature__foot">
              <div className="feature__actions">
                <a className="btn btn--action" href="#advisor">
                  {brochure ? (
                    <>
                      <DownloadIcon />
                      {locale === 'ar' ? 'احصل على الكتيّب' : 'Get the brochure'}
                    </>
                  ) : (
                    d.viewing
                  )}
                </a>
                {wa && (
                  <a className="btn btn--line" href={wa} target="_blank" rel="noopener">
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
              {plan.length > 0 && (
                <section aria-labelledby="plan-title">
                  <h2 id="plan-title" className="deck__title display">
                    {d.plan} <span className="deck__figure">{planShorthand(plan)}</span>
                  </h2>
                  <div className="ruler" role="img" aria-label={plan.map((m) => `${m.percent}% ${m.label}`).join(', ')}>
                    {plan.map((m) => (
                      <div key={m.id ?? m.label} className="ruler__seg" style={{ flex: `${m.percent} 1 0` }}>
                        {m.percent}%
                      </div>
                    ))}
                  </div>
                  <ol className="ruler__legend">
                    {plan.map((m) => (
                      <li key={m.id ?? m.label} style={{ flex: `${m.percent} 1 0` }}>
                        {m.label}
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              {p.description && (
                <section aria-labelledby="about-title">
                  <h2 id="about-title" className="deck__title display">
                    {d.about}
                  </h2>
                  <RichText value={p.description} />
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
                    images={gallery.map((g) => ({ ...g!, alt: g!.alt }))}
                    labels={{ ...d.viewer, close: d.close }}
                    sizes="(max-width: 900px) 100vw, 40vw"
                  />
                </section>
              )}

              {(p.amenities?.length ?? 0) > 0 && (
                <section aria-labelledby="amenities-title">
                  <h2 id="amenities-title" className="deck__title display">
                    {d.amenities}
                  </h2>
                  <ul className="amenities">
                    {p.amenities!.map((a) => (
                      <li key={a}>{a.replace(/-/g, ' ')}</li>
                    ))}
                  </ul>
                </section>
              )}

              {nearby.length > 0 && (
                <section aria-labelledby="location-title">
                  <h2 id="location-title" className="deck__title display">
                    {d.location}
                  </h2>
                  <ul className="distances">
                    {nearby.map((n) => (
                      <li key={n.id ?? n.place} className="distance">
                        <span>{n.place}</span>
                        <span className="distance__bar" aria-hidden>
                          <span style={{ width: `${(n.minutes / longest) * 100}%` }} />
                        </span>
                        <span className="distance__min">{d.minutes(n.minutes, n.mode ?? 'drive')}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {(p.faqs?.length ?? 0) > 0 && (
                <section aria-labelledby="faq-title">
                  <h2 id="faq-title" className="deck__title display">
                    {d.faq}
                  </h2>
                  <div className="faq">
                    {p.faqs!.map((f) => (
                      <details key={f.id ?? f.question}>
                        <summary>{f.question}</summary>
                        <p>{f.answer}</p>
                      </details>
                    ))}
                  </div>
                </section>
              )}
            </div>

            <aside className="sheet" aria-label={p.title}>
              <p className="sheet__title display">{p.title}</p>
              <Entry facts={more} />
              {campaign?.slug && (
                <Link className="sheet__campaign" href={localePath(`/${campaign.slug}`, locale)}>
                  {d.campaign.campaignLink}
                </Link>
              )}
              {p.permitNumber && (
                <dl className="sheet__permit">
                  <dt className="label">{p.projectNumber ? d.permit : d.projectNo}</dt>
                  <dd dir="ltr">{p.permitNumber}</dd>
                </dl>
              )}
              {p.projectNumber && (
                <dl className="sheet__permit">
                  <dt className="label">{d.projectNo}</dt>
                  <dd dir="ltr">{p.projectNumber}</dd>
                </dl>
              )}
              <div className="sheet__actions">
                {wa && (
                  <a className="btn btn--action" href={wa} target="_blank" rel="noopener">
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

        {related.length > 0 && (
          <section className="section section--stone" aria-labelledby="related-title">
            <div className="wrap">
              <div className="section__head">
                <h2 id="related-title" className="section__title display">
                  {d.related}
                </h2>
              </div>
              <Catalogue items={related} />
            </div>
          </section>
        )}

        <Advisor
          site={site}
          heading={d.advisorAbout(p.title)}
          intro={d.advisorIntro}
          intent={brochure ? 'brochure' : 'viewing'}
          project={{ slug: p.slug!, name: p.title }}
        />
      </main>
      <Footer site={site} />
      <JsonLd data={[projectSchema(site, p), breadcrumbs(site, trail), ...(faqSchema(p.faqs) ? [faqSchema(p.faqs)!] : [])]} />
    </>
  )
}
