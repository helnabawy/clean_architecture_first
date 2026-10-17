import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Advisor } from '@/components/Advisor'
import { Cards } from '@/components/Cards'
import { Entry } from '@/components/Entry'
import { Footer } from '@/components/Footer'
import { JsonLd } from '@/components/JsonLd'
import { localePath } from '@/components/links'
import { Masthead } from '@/components/Masthead'
import { Mosaic } from '@/components/Mosaic'
import { RichText } from '@/components/RichText'
import { picture, projectView, type Fact } from '@/components/view'
import { t } from '@/lib/i18n'
import { areaSchema, breadcrumbs, faqSchema, metadata as buildMetadata } from '@/lib/seo'
import { getArea, getAreaProjectCounts, getAreas, getProjects, getSite } from '@/lib/site'
import type { Locale } from '@/lib/types'

type Params = Promise<{ site: string; locale: Locale; slug: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { site: s, locale, slug } = await params
  const site = await getSite(s, locale)
  const area = await getArea(site, slug)
  if (!area) return {}
  return buildMetadata(site, `/areas/${slug}`, area.meta, { title: area.name, description: area.summary, image: area.cover })
}

export default async function AreaPage({ params }: { params: Params }) {
  const { site: s, locale, slug } = await params
  const site = await getSite(s, locale)
  const area = await getArea(site, slug)
  if (!area) notFound()

  const d = t(locale)
  const [projects, allAreas, counts] = await Promise.all([
    getProjects(site, { area: { equals: area.id } }),
    getAreas(site),
    getAreaProjectCounts(site),
  ])
  const views = projects.map((p) => projectView(p, site))
  const cover = picture(area.cover, 'wide')
  const others = allAreas.filter((a) => a.id !== area.id).slice(0, 3)

  const profile: Fact[] = [...(projects.length ? [{ label: d.projects, value: d.projectsCount(projects.length) }] : [])]
  const facts = area.facts ?? []
  // The deck needs a reading column; without one, the sheet's facts join the head.
  const hasDeck = Boolean(area.guide || area.faqs?.length)
  const sheet: Fact[] = facts.map((f) => ({ label: f.label, value: f.value }))

  if (!hasDeck) profile.push(...sheet)

  const trail = [
    { name: d.home, path: '/' },
    { name: d.areas, path: '/areas' },
    { name: area.name, path: `/areas/${area.slug}` },
  ]

  return (
    <>
      <Masthead site={site} altPath={`/areas/${area.slug}`} />
      <main id="main">
        <section className="section section--stone devhead" aria-labelledby="area-title">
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
                <h1 id="area-title" className="section__title display">
                  {area.name}
                </h1>
                {area.summary && <p className="devhead__summary">{area.summary}</p>}
                {profile.length > 0 && <Entry facts={profile} />}
                <div className="feature__actions">
                  <a className="btn btn--action" href="#advisor">
                    {d.form.submit}
                  </a>
                </div>
              </div>
              {cover && (
                <figure className="devhead__cover">
                  <Image src={cover.src} width={cover.width} height={cover.height} alt={cover.alt} sizes="(max-width: 900px) 100vw, 50vw" priority />
                </figure>
              )}
            </div>
          </div>
        </section>

        {hasDeck && (
          <div className="section">
            <div className="wrap deck">
              <div className="deck__main">
                {area.guide && (
                  <section aria-labelledby="about-title">
                    <h2 id="about-title" className="deck__title display">
                      {d.aboutArea(area.name)}
                    </h2>
                    <RichText value={area.guide} className="perf" />
                  </section>
                )}

                {(area.faqs?.length ?? 0) > 0 && (
                  <section aria-labelledby="faq-title">
                    <h2 id="faq-title" className="deck__title display">
                      {d.areaFaq}
                    </h2>
                    <div className="faq">
                      {area.faqs!.map((f) => (
                        <details key={f.id ?? f.question}>
                          <summary>{f.question}</summary>
                          <p>{f.answer}</p>
                        </details>
                      ))}
                    </div>
                  </section>
                )}
              </div>

              {sheet.length > 0 && (
                <aside className="sheet" aria-label={area.name}>
                  <p className="sheet__title display">{d.keyFacts}</p>
                  <Entry facts={sheet} />
                </aside>
              )}
            </div>
          </div>
        )}

        <section className="section section--stone" aria-labelledby="projects-title">
          <div className="wrap">
            <div className="section__head">
              <h2 id="projects-title" className="section__title display">
                {d.areaProjects(area.name)}
              </h2>
            </div>
            {views.length > 0 ? <Cards items={views} locale={locale} badge="status" /> : <p className="section__intro devhead__empty">{d.noAreaProjects}</p>}
          </div>
        </section>

        {others.length > 0 && (
          <section className="section" aria-labelledby="other-areas-title">
            <div className="wrap">
              <div className="section__head">
                <h2 id="other-areas-title" className="section__title display">
                  {d.otherAreas}
                </h2>
              </div>
              <Mosaic
                locale={locale}
                tiles={others.map((a) => ({
                  id: a.id,
                  name: a.name,
                  href: localePath(`/areas/${a.slug}`, locale),
                  image: picture(a.cover, 'card'),
                  count: counts.get(a.id) ?? 0,
                }))}
              />
              <p className="section__more">
                <Link className="btn btn--line btn--small" href={localePath('/areas', locale)}>
                  {d.allAreas}
                </Link>
              </p>
            </div>
          </section>
        )}

        <Advisor site={site} heading={d.advisorArea(area.name)} intro={d.advisorAreaIntro} />
      </main>
      <Footer site={site} />
      <JsonLd data={[areaSchema(site, area), breadcrumbs(site, trail), ...(faqSchema(area.faqs) ? [faqSchema(area.faqs)!] : [])]} />
    </>
  )
}
