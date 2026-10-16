import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Advisor } from '@/components/Advisor'
import { Cards } from '@/components/Cards'
import { Entry } from '@/components/Entry'
import { Footer } from '@/components/Footer'
import { PhoneIcon, WhatsAppIcon } from '@/components/icons'
import { JsonLd } from '@/components/JsonLd'
import { localePath } from '@/components/links'
import { Masthead } from '@/components/Masthead'
import { RichText } from '@/components/RichText'
import { picture, projectView, type Fact } from '@/components/view'
import { whatsappHref } from '@/lib/format'
import { t } from '@/lib/i18n'
import { breadcrumbs, developerSchema, faqSchema, metadata as buildMetadata } from '@/lib/seo'
import { getDeveloper, getDevelopers, getProjects, getSite } from '@/lib/site'
import type { Locale } from '@/lib/types'

type Params = Promise<{ site: string; locale: Locale; slug: string }>

/** A website as people say it: no scheme, no www, no trailing slash. */
const bareHost = (href: string) => href.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '')

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { site: s, locale, slug } = await params
  const site = await getSite(s, locale)
  const dev = await getDeveloper(site, slug)
  if (!dev) return {}
  const d = t(locale)
  return buildMetadata(site, `/developers/${slug}`, dev.meta, {
    title: dev.name,
    description: dev.summary ?? d.developerProjects(dev.name),
    image: dev.cover ?? dev.logo,
  })
}

export default async function DeveloperPage({ params }: { params: Params }) {
  const { site: s, locale, slug } = await params
  const site = await getSite(s, locale)
  const dev = await getDeveloper(site, slug)
  if (!dev) notFound()

  const d = t(locale)
  const [projects, all] = await Promise.all([getProjects(site, { developer: { equals: dev.id } }), getDevelopers(site)])
  const views = projects.map((p) => projectView(p, site))
  const logo = picture(dev.logo, 'thumb')
  // Without a cover of its own, the developer is pictured by its latest project.
  const cover = picture(dev.cover) ?? views.find((v) => v.image)?.image ?? null
  const others = all.filter((o) => o.id !== dev.id && o.partner).slice(0, 10)
  const wa = whatsappHref(site.brand?.whatsapp, `${d.whatsapp}: ${dev.name}`)

  const profile: Fact[] = [
    ...(dev.founded ? [{ label: d.founded, value: String(dev.founded) }] : []),
    ...(dev.headquarters ? [{ label: d.headquarters, value: dev.headquarters }] : []),
    ...(projects.length ? [{ label: d.projects, value: d.projectsCount(projects.length) }] : []),
  ]
  const facts = dev.facts ?? []
  // The deck needs a reading column; without one, the sheet's facts join the head.
  const hasDeck = Boolean(dev.about || dev.faqs?.length)
  // The sheet carries what the head leaves out: the sourced figures and the website.
  const sheet: Fact[] = [
    ...facts.map((f) => ({ label: f.label, value: f.value })),
    ...(dev.website ? [{ label: d.website, value: bareHost(dev.website) }] : []),
  ]

  if (!hasDeck) profile.push(...sheet)

  const trail = [
    { name: d.home, path: '/' },
    { name: d.developers, path: '/developers' },
    { name: dev.name, path: `/developers/${dev.slug}` },
  ]

  return (
    <>
      <Masthead site={site} altPath={`/developers/${dev.slug}`} />
      <main id="main">
        <section className="section section--stone devhead" aria-labelledby="developer-title">
          <div className="wrap">
            <nav className="crumbs" aria-label="Breadcrumb">
              <ol>
                {trail.map((c, i) => (
                  <li key={c.path}>
                    {i < trail.length - 1 ? <Link href={localePath(c.path, locale)}>{c.name}</Link> : <span aria-current="page">{c.name}</span>}
                  </li>
                ))}
              </ol>
            </nav>
            <div className="devhead__grid">
              <div className="devhead__body">
                <div className="devhead__title">
                  {logo && (
                    <span className="dev__mark devhead__mark">
                      <Image src={logo.src} width={logo.width} height={logo.height} alt={`${dev.name} logo`} sizes="200px" priority />
                    </span>
                  )}
                  <h1 id="developer-title" className="section__title display">
                    {dev.name}
                  </h1>
                </div>
                {dev.summary && <p className="devhead__summary">{dev.summary}</p>}
                {profile.length > 0 && <Entry facts={profile} />}
                <div className="feature__actions">
                  <a className="btn btn--action" href="#advisor">
                    {d.form.submit}
                  </a>
                  {wa && (
                    <a className="btn btn--line" href={wa} target="_blank" rel="noopener">
                      <WhatsAppIcon />
                      {d.whatsappShort}
                    </a>
                  )}
                </div>
              </div>
              {cover && (
                <figure className="devhead__cover">
                  <Image src={cover.src} unoptimized={cover.remote} width={cover.width} height={cover.height} alt={cover.alt} sizes="(max-width: 900px) 100vw, 50vw" priority />
                </figure>
              )}
            </div>
          </div>
        </section>

        {hasDeck && (
          <div className="section">
            <div className="wrap deck">
              <div className="deck__main">
                {dev.about && (
                  <section aria-labelledby="about-title">
                    <h2 id="about-title" className="deck__title display">
                      {d.aboutDeveloper(dev.name)}
                    </h2>
                    <RichText value={dev.about} className="perf" />
                  </section>
                )}

                {(dev.faqs?.length ?? 0) > 0 && (
                  <section aria-labelledby="faq-title">
                    <h2 id="faq-title" className="deck__title display">
                      {d.developerFaq}
                    </h2>
                    <div className="faq">
                      {dev.faqs!.map((f) => (
                        <details key={f.id ?? f.question}>
                          <summary>{f.question}</summary>
                          <p>{f.answer}</p>
                        </details>
                      ))}
                    </div>
                  </section>
                )}
              </div>

              <aside className="sheet" aria-label={dev.name}>
                <p className="sheet__title display">{sheet.length ? d.keyFacts : dev.name}</p>
                {sheet.length > 0 && <Entry facts={sheet} />}
                <div className="sheet__actions">
                  {dev.website && (
                    <a className="btn btn--line" href={dev.website} target="_blank" rel="noopener">
                      {bareHost(dev.website)}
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
        )}

        <section className="section section--stone" aria-labelledby="projects-title">
          <div className="wrap">
            <div className="section__head">
              <h2 id="projects-title" className="section__title display">
                {d.developerProjects(dev.name)}
              </h2>
            </div>
            {views.length > 0 ? <Cards items={views} locale={locale} badge="status" /> : <p className="section__intro devhead__empty">{d.noDeveloperProjects}</p>}
          </div>
        </section>

        {others.length > 0 && (
          <section className="section" aria-labelledby="others-title">
            <div className="wrap">
              <div className="section__head">
                <h2 id="others-title" className="section__title display">
                  {d.developers}
                </h2>
              </div>
              <ul className="logos">
                {others.map((o) => {
                  const mark = picture(o.logo, 'thumb')
                  return (
                    <li key={o.id}>
                      <Link href={localePath(`/developers/${o.slug}`, locale)}>
                        {mark ? <Image src={mark.src} width={mark.width} height={mark.height} alt={o.name} sizes="160px" /> : o.name}
                      </Link>
                    </li>
                  )
                })}
              </ul>
              <div className="section__more">
                <Link className="btn btn--line btn--small" href={localePath('/developers', locale)}>
                  {d.allDevelopers}
                </Link>
              </div>
            </div>
          </section>
        )}

        <Advisor site={site} heading={d.advisorDeveloper(dev.name)} intro={d.advisorDeveloperIntro} />
      </main>
      <Footer site={site} />
      <JsonLd data={[developerSchema(site, dev), breadcrumbs(site, trail), ...(faqSchema(dev.faqs) ? [faqSchema(dev.faqs)!] : [])]} />
    </>
  )
}
