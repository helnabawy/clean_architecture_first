import type { Metadata } from 'next'

import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Cards } from '@/components/Cards'
import { Footer } from '@/components/Footer'
import { SearchIcon } from '@/components/icons'
import { JsonLd } from '@/components/JsonLd'
import { localePath } from '@/components/links'
import { Masthead } from '@/components/Masthead'
import { listingView } from '@/components/view'
import { t } from '@/lib/i18n'
import { breadcrumbs, metadata as buildMetadata } from '@/lib/seo'
import { getAreas, getListings, getSite } from '@/lib/site'
import type { Listing, Locale } from '@/lib/types'

type Action = Listing['action']
type Params = Promise<{ site: string; locale: Locale; action: string }>
type Query = Promise<{ type?: string; area?: string; sort?: string }>

/** The old site's /action/buy/ and /action/rent/, kept at the same paths. */
const ACTIONS: Action[] = ['buy', 'rent']
const TYPES: Listing['type'][] = ['apartment', 'villa', 'townhouse', 'penthouse', 'office', 'retail', 'plot']
const SORTS: Record<string, string> = { newest: '-updatedAt', 'price-asc': 'price', 'price-desc': '-price' }

const isAction = (v: string): v is Action => (ACTIONS as string[]).includes(v)

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { site: s, locale, action } = await params
  if (!isAction(action)) notFound()
  const site = await getSite(s, locale)
  const d = t(locale).listings
  return buildMetadata(site, `/action/${action}`, null, { title: d.title[action]!, description: d.intro[action]! })
}

/**
 * Properties for sale or to rent. The filters are a plain GET form, as on the
 * projects index, so a filtered list is a shareable URL and works before any
 * JavaScript loads; unknown values are ignored rather than emptying the list.
 */
export default async function ListingAction({ params, searchParams }: { params: Params; searchParams: Query }) {
  const { site: s, locale, action } = await params
  if (!isAction(action)) notFound()
  const query = await searchParams
  const site = await getSite(s, locale)
  const d = t(locale)
  const l = d.listings
  const path = `/action/${action}`

  const areas = await getAreas(site)
  const area = areas.find((a) => a.slug === query.area)
  const type = TYPES.find((v) => v === query.type)
  const sort = query.sort && query.sort in SORTS ? query.sort : 'newest'
  const where = { and: [...(type ? [{ type: { equals: type } }] : []), ...(area ? [{ area: { equals: area.id } }] : [])] }
  const listings = await getListings(site, action, where, SORTS[sort])
  const filtered = Boolean(type || area)

  return (
    <>
      <Masthead site={site} altPath={path} />
      <main id="main">
        <section className="section section--stone" aria-labelledby="listings-title">
          <div className="wrap">
            <div className="section__head">
              <h1 id="listings-title" className="section__title display">
                {l.title[action]}
              </h1>
              <p className="section__intro">{l.intro[action]}</p>
            </div>

            <nav className="topics" aria-label={l.actionsLabel}>
              <ul>
                {ACTIONS.map((a) => (
                  <li key={a}>
                    <Link className="topic" href={localePath(`/action/${a}`, locale)} aria-current={a === action ? 'page' : undefined}>
                      {l[a]}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <form className="searchbar searchbar--filters" action={localePath(path, locale)} method="get" aria-label={l.legend}>
              <div className="searchbar__field">
                <label className="visually-hidden" htmlFor="type">
                  {l.type}
                </label>
                <select id="type" name="type" defaultValue={type ?? ''}>
                  <option value="">{l.anyType}</option>
                  {TYPES.map((v) => (
                    <option key={v} value={v}>
                      {l.types[v]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="searchbar__field">
                <label className="visually-hidden" htmlFor="area">
                  {l.area}
                </label>
                <select id="area" name="area" defaultValue={area?.slug ?? ''}>
                  <option value="">{l.anyArea}</option>
                  {areas.map((a) => (
                    <option key={a.id} value={a.slug}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="searchbar__field">
                <label className="visually-hidden" htmlFor="sort">
                  {l.sort}
                </label>
                <select id="sort" name="sort" defaultValue={sort}>
                  {Object.keys(SORTS).map((v) => (
                    <option key={v} value={v}>
                      {l.sorts[v]}
                    </option>
                  ))}
                </select>
              </div>

              <button className="btn btn--action searchbar__go" type="submit">
                <SearchIcon />
                {l.submit}
              </button>
            </form>

            {filtered && (
              <div className="section__more">
                <p aria-live="polite">{listings.length ? l.results(listings.length) : l.none}</p>
                <Link className="btn btn--line btn--small" href={localePath(path, locale)}>
                  {l.clear}
                </Link>
              </div>
            )}

            {listings.length > 0 ? (
              <Cards items={listings.map((x) => listingView(x, site))} locale={locale} badge="own" />
            ) : (
              !filtered && <p className="blog__empty">{l.empty}</p>
            )}
          </div>
        </section>
      </main>
      <Footer site={site} />
      <JsonLd
        data={breadcrumbs(site, [
          { name: d.home, path: '/' },
          { name: l[action], path },
        ])}
      />
    </>
  )
}
