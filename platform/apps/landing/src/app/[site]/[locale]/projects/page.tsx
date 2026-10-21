import type { Metadata } from 'next'

import Link from 'next/link'

import { Footer } from '@/components/Footer'
import { Masthead } from '@/components/Masthead'
import { JsonLd } from '@/components/JsonLd'
import { Catalogue } from '@/components/Catalogue'
import { SearchBar } from '@/components/Hero'
import { localePath } from '@/components/links'
import { projectView } from '@/components/view'
import { t } from '@/lib/i18n'
import { breadcrumbs, metadata as buildMetadata } from '@/lib/seo'
import { getProjects, getSite } from '@/lib/site'
import type { Area, Locale, Project } from '@/lib/types'

type Params = Promise<{ site: string; locale: Locale }>
type Query = Promise<{ q?: string; type?: string; status?: string; exclusive?: string }>

/**
 * The hero's search runs against this page as a plain GET, so a result is a
 * shareable URL and the control works before any JavaScript loads. Matching
 * happens here rather than in the query because the text field spans a
 * project's title, its area and its developer.
 */
function matches(p: Project, { q, type, status }: { q?: string; type?: string; status?: string }) {
  if (status && p.status !== status) return false
  if (type && !((p.propertyTypes ?? []) as string[]).includes(type)) return false
  if (!q) return true
  const area = typeof p.area === 'object' ? (p.area as Area | null)?.name : null
  const developer = typeof p.developer === 'object' ? (p.developer as { name?: string } | null)?.name : null
  const haystack = [p.title, p.summary, area, developer].filter(Boolean).join(' ').toLowerCase()
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(term))
}

/** `?exclusive=1` narrows the index to the agency's exclusive mandates — the exclusives grid's "All exclusives" lands here. */
function heading(site: Awaited<ReturnType<typeof getSite>>, exclusive: boolean) {
  const d = t(site.locale)
  return exclusive
    ? { title: d.allExclusives(site.brand?.siteName ?? site.tenant.name), intro: d.allExclusivesIntro }
    : { title: d.allProjects, intro: d.allProjectsIntro }
}

export async function generateMetadata({ params, searchParams }: { params: Params; searchParams: Query }): Promise<Metadata> {
  const { site: s, locale } = await params
  const { exclusive } = await searchParams
  const site = await getSite(s, locale)
  const { title, intro } = heading(site, Boolean(exclusive))
  return buildMetadata(site, '/projects', null, { title, description: intro })
}

export default async function Projects({ params, searchParams }: { params: Params; searchParams: Query }) {
  const { site: s, locale } = await params
  const query = await searchParams
  const site = await getSite(s, locale)
  const d = t(locale)
  const exclusive = Boolean(query.exclusive)
  const all = await getProjects(site, exclusive ? { exclusive: { equals: true } } : {})
  const searched = Boolean(query.q || query.type || query.status)
  const projects = searched ? all.filter((p) => matches(p, query)) : all
  const types = [...new Set(all.flatMap((p) => p.propertyTypes ?? []))].sort()
  const { title, intro } = heading(site, exclusive)
  const base = exclusive ? '/projects?exclusive=1' : '/projects'

  return (
    <>
      <Masthead site={site} altPath="/projects" />
      <main id="main">
        <section className="section section--stone" aria-labelledby="projects-title">
          <div className="wrap">
            <div className="section__head">
              <h1 id="projects-title" className="section__title display">
                {title}
              </h1>
              <p className="section__intro">{intro}</p>
            </div>

            <SearchBar site={site} types={types} exclusive={exclusive} />

            {searched && (
              <div className="section__more">
                <p aria-live="polite">{projects.length ? d.search.results(projects.length) : d.search.none}</p>
                <Link className="btn btn--line btn--small" href={localePath(base, locale)}>
                  {d.search.clear}
                </Link>
              </div>
            )}

            {projects.length > 0 && <Catalogue items={projects.map((p) => projectView(p, site))} />}
          </div>
        </section>
      </main>
      <Footer site={site} />
      <JsonLd
        data={breadcrumbs(site, [
          { name: d.home, path: '/' },
          { name: d.projects, path: '/projects' },
        ])}
      />
    </>
  )
}
