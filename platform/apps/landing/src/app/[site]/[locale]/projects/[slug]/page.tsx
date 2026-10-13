import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { CSSProperties } from 'react'

import { Advisor } from '@/components/Advisor'
import { Footer } from '@/components/Footer'
import { Gunwale } from '@/components/Gunwale'
import { DownloadIcon, PhoneIcon, WhatsAppIcon } from '@/components/icons'
import { JsonLd } from '@/components/JsonLd'
import { localePath } from '@/components/links'
import { Mooring } from '@/components/Mooring'
import { RichText } from '@/components/RichText'
import { picture, projectView } from '@/components/view'
import { Waterline } from '@/components/Waterline'
import { bedrooms, planShorthand, priceLabel, quarter, rel, size, whatsappHref } from '@/lib/format'
import { t } from '@/lib/i18n'
import { breadcrumbs, faqSchema, metadata as buildMetadata, projectSchema } from '@/lib/seo'
import { getAltTitles, getProject, getProjects, getSite } from '@/lib/site'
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
  const [alt, siblings] = await Promise.all([
    getAltTitles(site, [p.id]),
    area ? getProjects(site, { and: [{ area: { equals: area.id } }, { id: { not_equals: p.id } }] }, 4) : Promise.resolve([]),
  ])
  const view = projectView(p, site, { altTitle: alt.get(p.id) })
  const paint = { '--paint': area?.paint ?? undefined } as CSSProperties
  const wa = whatsappHref(site.brand?.whatsapp, `${d.whatsapp}: ${p.title}`)
  const brochure = rel<Media>(p.brochure)

  const facts = [
    { label: d.status, value: d.statuses[p.status] ?? p.status },
    { label: d.price, value: priceLabel(p, locale) },
    ...(bedrooms(p, locale) ? [{ label: d.bedrooms, value: bedrooms(p, locale)! }] : []),
    ...(size(p, locale) ? [{ label: d.size, value: size(p, locale)! }] : []),
    ...(quarter(p.handover, locale)
      ? [{ label: d.handover, value: quarter(p.handover, locale)! }]
      : developer
        ? [{ label: d.developer, value: developer.name }]
        : []),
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
      <Gunwale site={site} altPath={`/projects/${p.slug}`} />
      <main id="main">
        <section className="hull painted" style={paint} aria-labelledby="project-title">
          <div className="wrap hull__grid">
            <nav className="hull__crumbs" aria-label="Breadcrumb">
              <ol>
                {trail.map((c, i) => (
                  <li key={c.path}>
                    {i < trail.length - 1 ? <Link href={localePath(c.path, locale)}>{c.name}</Link> : <span aria-current="page">{c.name}</span>}
                  </li>
                ))}
              </ol>
            </nav>
            <div className="hull__namebox">
              <h1 id="project-title" className="hull__name sign">
                {p.title}
              </h1>
            </div>
            <div className="hull__side">
              {view.alt && (
                <p className="hull__alt sign" lang={locale === 'en' ? 'ar' : 'en'}>
                  {view.alt}
                </p>
              )}
              {view.image && (
                <figure className="hatch--wide">
                  <div className="hatch">
                    <Image src={view.image.src} width={view.image.width} height={view.image.height} alt={view.image.alt} sizes="(max-width: 860px) 92vw, 40vw" priority />
                  </div>
                  <figcaption className="hatch-caption">{locale === 'ar' ? 'صورة توضيحية من المطوّر' : 'Developer render'}</figcaption>
                </figure>
              )}
            </div>
            <div className="hull__copy">
              <p className="hull__summary">{p.summary}</p>
              <div className="hull__actions">
                {wa && (
                  <a className="btn btn--action" href={wa} target="_blank" rel="noopener">
                    <WhatsAppIcon />
                    {d.whatsapp}
                  </a>
                )}
                {brochure?.url ? (
                  <a className="btn btn--line" href="#advisor">
                    <DownloadIcon />
                    {locale === 'ar' ? 'احصل على الكتيّب' : 'Get the brochure'}
                  </a>
                ) : (
                  <a className="btn btn--line" href="#advisor">
                    {d.form.submit}
                  </a>
                )}
              </div>
            </div>
          </div>
          <Waterline facts={facts} />
          {view.image && (
            <div className="wrap hatch--narrow-wrap">
              <figure className="hatch--narrow">
                <div className="hatch">
                  <Image src={view.image.src} width={view.image.width} height={view.image.height} alt={view.image.alt} sizes="92vw" />
                </div>
              </figure>
            </div>
          )}
        </section>

        <div className="section">
          <div className="wrap deck">
            <div className="deck__main">
              {plan.length > 0 && (
                <section aria-labelledby="plan-title" style={paint}>
                  <h2 id="plan-title" className="deck__title sign">
                    {d.plan} <span className="figures">{planShorthand(plan)}</span>
                  </h2>
                  <div className="ruler" role="img" aria-label={plan.map((m) => `${m.percent}% ${m.label}`).join(', ')}>
                    {plan.map((m) => (
                      <div key={m.id ?? m.label} className="ruler__seg figures" style={{ flex: `${m.percent} 1 0` }}>
                        {m.percent}%
                      </div>
                    ))}
                  </div>
                  <ol className="ruler__legend">
                    {plan.map((m) => (
                      <li key={m.id ?? m.label} style={{ flex: `${m.percent} 1 0` }}>
                        <span className="figures">{m.percent}%</span>
                        {m.label}
                      </li>
                    ))}
                  </ol>
                  <div className="ruler__scale figures" aria-hidden>
                    <span>0%</span>
                    <span>50%</span>
                    <span>100%</span>
                  </div>
                </section>
              )}

              {p.description && (
                <section aria-labelledby="about-title">
                  <h2 id="about-title" className="deck__title sign">
                    {d.about}
                  </h2>
                  <RichText value={p.description} />
                </section>
              )}

              {gallery.length > 0 && (
                <section aria-labelledby="gallery-title">
                  <h2 id="gallery-title" className="deck__title sign">
                    {d.gallery}
                  </h2>
                  <div className="gallery">
                    {gallery.map((g) => (
                      <div className="hatch" key={g!.src}>
                        <Image src={g!.src} width={g!.width} height={g!.height} alt={g!.alt} sizes="(max-width: 860px) 92vw, 30vw" />
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {(p.amenities?.length ?? 0) > 0 && (
                <section aria-labelledby="amenities-title">
                  <h2 id="amenities-title" className="deck__title sign">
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
                <section aria-labelledby="location-title" style={paint}>
                  <h2 id="location-title" className="deck__title sign">
                    {d.location}
                  </h2>
                  <ul className="distances">
                    {nearby.map((n) => (
                      <li key={n.id ?? n.place} className="distance">
                        <span>{n.place}</span>
                        <span className="distance__bar" aria-hidden>
                          <span style={{ width: `${(n.minutes / longest) * 100}%` }} />
                        </span>
                        <span className="figures">{d.minutes(n.minutes, n.mode ?? 'drive')}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {(p.faqs?.length ?? 0) > 0 && (
                <section aria-labelledby="faq-title">
                  <h2 id="faq-title" className="deck__title sign">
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

            <aside className="plate-card painted" style={paint} aria-label={d.whatsapp}>
              <p className="plate-card__title sign">{p.title}</p>
              {wa && (
                <a className="btn btn--action" href={wa} target="_blank" rel="noopener">
                  <WhatsAppIcon />
                  {d.whatsapp}
                </a>
              )}
              {site.brand?.phone && (
                <a className="btn btn--line" href={`tel:${site.brand.phone}`}>
                  <PhoneIcon />
                  <span dir="ltr" className="figures">
                    {site.brand.phone}
                  </span>
                </a>
              )}
              <dl>
                {developer && (
                  <div>
                    <dt>{d.developer}</dt>
                    <dd>{developer.name}</dd>
                  </div>
                )}
                {area && (
                  <div>
                    <dt>{d.island}</dt>
                    <dd>{area.name}</dd>
                  </div>
                )}
                {p.permitNumber && (
                  <div>
                    <dt>{d.permit}</dt>
                    <dd className="figures" dir="ltr">
                      {p.permitNumber}
                    </dd>
                  </div>
                )}
              </dl>
            </aside>
          </div>
        </div>

        {related.length > 0 && (
          <section className="section water" aria-labelledby="related-title">
            <div className="wrap">
              <div className="section__head">
                <h2 id="related-title" className="section__title sign">
                  {d.related}
                </h2>
              </div>
              <Mooring items={related} labels={{ plan: t(site.locale).plan, size: t(site.locale).size }} />
            </div>
          </section>
        )}

        <Advisor
          site={site}
          heading={d.advisorAbout(p.title)}
          intro={d.advisorIntro}
          intent={brochure?.url ? 'brochure' : 'viewing'}
          project={{ slug: p.slug!, name: p.title }}
          paint={area?.paint}
        />
      </main>
      <Footer site={site} />
      <JsonLd
        data={[projectSchema(site, p), breadcrumbs(site, trail), ...(faqSchema(p.faqs) ? [faqSchema(p.faqs)!] : [])]}
      />
    </>
  )
}
