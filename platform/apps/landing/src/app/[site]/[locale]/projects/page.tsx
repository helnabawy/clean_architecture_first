import type { Metadata } from 'next'

import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Footer } from '@/components/Footer'
import { Masthead } from '@/components/Masthead'
import { JsonLd } from '@/components/JsonLd'
import { Cards } from '@/components/Cards'
import { Catalogue } from '@/components/Catalogue'
import { GridIcon, ListIcon } from '@/components/icons'
import { SearchBar } from '@/components/Hero'
import { localePath } from '@/components/links'
import { Pager } from '@/components/Pager'
import { projectView } from '@/components/view'
import { t } from '@/lib/i18n'
import { breadcrumbs, metadata as buildMetadata } from '@/lib/seo'
import { getProjects, getSite, PROJECTS_PER_PAGE } from '@/lib/site'
import type { Area, Locale, Project } from '@/lib/types'

type Params = Promise<{ site: string; locale: Locale }>
type Query = Promise<{ q?: string; type?: string; status?: string; exclusive?: string; view?: string; page?: string }>

/** The index opens as cards, three to a row; `?view=list` shows the same projects as the ruled list. */
const VIEWS = ['grid', 'list'] as const
/** Enough to hold every project, since the search matches in memory and then pages the result. */
const ALL = 1000

/** `?page=` as a whole page number; anything else reads as the first page. */
const pageOf = (raw?: string) => (raw && /^[1-9]\d*$/.test(raw) ? Number(raw) : 1)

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
  const all = await getProjects(site, exclusive ? { exclusive: { equals: true } } : {}, ALL)
  const searched = Boolean(query.q || query.type || query.status)
  const projects = searched ? all.filter((p) => matches(p, query)) : all
  const types = [...new Set(all.flatMap((p) => p.propertyTypes ?? []))].sort()
  const { title, intro } = heading(site, exclusive)
  const view = VIEWS.find((v) => v === query.view) ?? 'grid'
  const base = exclusive ? '/projects?exclusive=1' : '/projects'
  const totalPages = Math.max(1, Math.ceil(projects.length / PROJECTS_PER_PAGE))
  const page = pageOf(query.page)
  // Past the last page there is nothing to list.
  if (page > totalPages) notFound()
  const items = projects.slice((page - 1) * PROJECTS_PER_PAGE, page * PROJECTS_PER_PAGE).map((p) => projectView(p, site))
  /** Every query value but the page, for the pager to carry. */
  const kept = Object.fromEntries(Object.entries(query).filter((e): e is [string, string] => typeof e[1] === 'string' && e[1] !== '' && e[0] !== 'page'))

  /** The current URL with only the view swapped, so switching keeps the search. */
  const viewHref = (v: (typeof VIEWS)[number]) => {
    const qs = new URLSearchParams(Object.entries(query).filter((e): e is [string, string] => typeof e[1] === 'string' && e[1] !== ''))
    if (v === 'grid') qs.delete('view')
    else qs.set('view', v)
    const s = qs.toString()
    return `${localePath('/projects', locale)}${s ? `?${s}` : ''}`
  }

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

            <SearchBar site={site} types={types} exclusive={exclusive} view={view === 'grid' ? undefined : view} />

            {(searched || projects.length > 0) && (
              <div className="results-bar">
                <p className="results-bar__count" aria-live="polite">
                  {searched ? (projects.length ? d.search.results(projects.length) : d.search.none) : d.search.count(projects.length)}
                  {searched && (
                    <Link className="results-bar__clear" href={localePath(base, locale) + (view === 'grid' ? '' : `${exclusive ? '&' : '?'}view=${view}`)}>
                      {d.search.clear}
                    </Link>
                  )}
                </p>

                {projects.length > 0 && (
                  <nav className="view-toggle" aria-label={d.listings.viewLabel}>
                    {VIEWS.map((v) => (
                      <Link
                        key={v}
                        className="view-toggle__option"
                        href={viewHref(v)}
                        aria-current={v === view ? 'true' : undefined}
                        title={d.listings[v]}
                        scroll={false}
                      >
                        {v === 'grid' ? <GridIcon /> : <ListIcon />}
                        <span className="visually-hidden">{d.listings[v]}</span>
                      </Link>
                    ))}
                  </nav>
                )}
              </div>
            )}

            {items.length > 0 && (view === 'grid' ? <Cards items={items} locale={locale} badge="status" /> : <Catalogue items={items} />)}
            <Pager path="/projects" page={page} totalPages={totalPages} locale={locale} query={kept} />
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
