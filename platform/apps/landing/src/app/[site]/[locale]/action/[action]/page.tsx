import type { Metadata } from 'next'

import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Cards } from '@/components/Cards'
import { Catalogue } from '@/components/Catalogue'
import { Footer } from '@/components/Footer'
import { GridIcon, ListIcon, SearchIcon } from '@/components/icons'
import { JsonLd } from '@/components/JsonLd'
import { localePath } from '@/components/links'
import { Masthead } from '@/components/Masthead'
import { listingView } from '@/components/view'
import { price } from '@/lib/format'
import { t } from '@/lib/i18n'
import { breadcrumbs, metadata as buildMetadata } from '@/lib/seo'
import { getAreas, getListings, getSite } from '@/lib/site'
import type { Area, Listing, Locale } from '@/lib/types'

type Action = Listing['action']
type Params = Promise<{ site: string; locale: Locale; action: string }>
type Query = Promise<{
  type?: string
  city?: string
  area?: string
  beds?: string
  baths?: string
  min?: string
  max?: string
  sort?: string
  view?: string
}>

/** The old site's /action/buy/ and /action/rent/, kept at the same paths. */
const ACTIONS: Action[] = ['buy', 'rent']
const TYPES: Listing['type'][] = ['apartment', 'villa', 'townhouse', 'penthouse', 'office', 'retail', 'plot']
const SORTS: Record<string, string> = {
  newest: '-updatedAt',
  oldest: 'updatedAt',
  'price-asc': 'price',
  'price-desc': '-price',
  'beds-desc': '-bedrooms',
  'beds-asc': 'bedrooms',
  'baths-desc': '-bathrooms',
  'baths-asc': 'bathrooms',
}
const ROOMS = [1, 2, 3, 4, 5]
/** Price steps in AED: sale prices and yearly rents live on different scales. */
const PRICES: Record<Action, number[]> = {
  buy: [500_000, 1_000_000, 1_500_000, 2_000_000, 3_000_000, 5_000_000, 10_000_000, 20_000_000],
  rent: [30_000, 50_000, 75_000, 100_000, 150_000, 200_000, 300_000, 500_000],
}
const VIEWS = ['grid', 'list'] as const

const isAction = (v: string): v is Action => (ACTIONS as string[]).includes(v)
/** A number only when it is one of the offered steps, so a hand-edited URL cannot select a value the form does not show. */
const pick = (v: string | undefined, steps: number[]) => steps.find((n) => String(n) === v)

/** True when `a` is `root` or sits somewhere under it, following each area's parent. */
function within(a: Area, root: Area, byId: Map<number, Area>): boolean {
  for (let cur: Area | undefined = a, hops = 0; cur && hops < 8; hops++) {
    if (cur.id === root.id) return true
    const parent: Area['parent'] = cur.parent
    cur = parent == null ? undefined : byId.get(typeof parent === 'number' ? parent : parent.id)
  }
  return false
}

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

  const all = await getAreas(site)
  const byId = new Map(all.map((a) => [a.id, a]))
  const cities = all.filter((a) => a.kind === 'city')
  const city = cities.find((a) => a.slug === query.city)
  // The area list narrows to the chosen city, as the reference's does.
  const areas = all.filter((a) => a.kind !== 'city' && (!city || within(a, city, byId)))
  const area = areas.find((a) => a.slug === query.area)
  const type = TYPES.find((v) => v === query.type)
  const beds = pick(query.beds, ROOMS)
  const baths = pick(query.baths, ROOMS)
  const min = pick(query.min, PRICES[action])
  const max = pick(query.max, PRICES[action])
  const sort = query.sort && query.sort in SORTS ? query.sort : 'newest'
  const view = VIEWS.find((v) => v === query.view) ?? 'grid'

  const inCity = city ? all.filter((a) => within(a, city, byId)).map((a) => a.id) : []
  const where = {
    and: [
      ...(type ? [{ type: { equals: type } }] : []),
      ...(area ? [{ area: { equals: area.id } }] : city ? [{ area: { in: inCity.join(',') } }] : []),
      ...(beds ? [{ bedrooms: { greater_than_equal: beds } }] : []),
      ...(baths ? [{ bathrooms: { greater_than_equal: baths } }] : []),
      ...(min ? [{ price: { greater_than_equal: min } }] : []),
      ...(max ? [{ price: { less_than_equal: max } }] : []),
    ],
  }
  const listings = await getListings(site, action, where, SORTS[sort])
  const filtered = Boolean(type || city || area || beds || baths || min || max)

  /** The current URL with only the view swapped, so switching keeps every filter. */
  const viewHref = (v: (typeof VIEWS)[number]) => {
    const qs = new URLSearchParams(Object.entries(query).filter((e): e is [string, string] => typeof e[1] === 'string' && e[1] !== ''))
    if (v === 'grid') qs.delete('view')
    else qs.set('view', v)
    const s = qs.toString()
    return `${localePath(path, locale)}${s ? `?${s}` : ''}`
  }
  const money = (n: number) => price(n, 'AED', locale)
  const select = (id: string, label: string, value: string | number | undefined, options: [string | number, string][]) => (
    <div className="searchbar__field">
      <label className="visually-hidden" htmlFor={id}>
        {label}
      </label>
      <select id={id} name={id} defaultValue={value ?? ''}>
        {options.map(([v, text]) => (
          <option key={v} value={v}>
            {text}
          </option>
        ))}
      </select>
    </div>
  )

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
              {select('type', l.type, type, [['', l.anyType], ...TYPES.map((v): [string, string] => [v, l.types[v]!])])}
              {cities.length > 0 && select('city', l.city, city?.slug, [['', l.anyCity], ...cities.map((a): [string, string] => [a.slug, a.name])])}
              {select('area', l.area, area?.slug, [['', l.anyArea], ...areas.map((a): [string, string] => [a.slug, a.name])])}
              {select('beds', l.bedsLabel, beds, [['', l.anyBeds], ...ROOMS.map((n): [number, string] => [n, l.bedsMin(n)])])}
              {select('baths', l.bathsLabel, baths, [['', l.anyBaths], ...ROOMS.map((n): [number, string] => [n, l.bathsMin(n)])])}
              {select('min', l.minPrice, min, [['', l.noMin], ...PRICES[action].map((n): [number, string] => [n, l.priceFrom(money(n))])])}
              {select('max', l.maxPrice, max, [['', l.noMax], ...PRICES[action].map((n): [number, string] => [n, l.priceTo(money(n))])])}
              {select('sort', l.sort, sort, Object.keys(SORTS).map((v): [string, string] => [v, l.sorts[v]!]))}
              {view !== 'grid' && <input type="hidden" name="view" value={view} />}

              <button className="btn btn--action searchbar__go" type="submit">
                <SearchIcon />
                {l.submit}
              </button>
            </form>

            <div className="results-bar">
              <p className="results-bar__count" aria-live="polite">
                {filtered ? (listings.length ? l.results(listings.length) : l.none) : l.count(listings.length)}
                {filtered && (
                  <Link className="results-bar__clear" href={localePath(path, locale) + (view === 'grid' ? '' : `?view=${view}`)}>
                    {l.clear}
                  </Link>
                )}
              </p>

              {listings.length > 0 && (
                <nav className="view-toggle" aria-label={l.viewLabel}>
                  {VIEWS.map((v) => (
                    <Link
                      key={v}
                      className="view-toggle__option"
                      href={viewHref(v)}
                      aria-current={v === view ? 'true' : undefined}
                      title={l[v]}
                      scroll={false}
                    >
                      {v === 'grid' ? <GridIcon /> : <ListIcon />}
                      <span className="visually-hidden">{l[v]}</span>
                    </Link>
                  ))}
                </nav>
              )}
            </div>

            {listings.length > 0 ? (
              view === 'list' ? (
                <Catalogue items={listings.map((x) => listingView(x, site))} />
              ) : (
                <Cards items={listings.map((x) => listingView(x, site))} locale={locale} badge="own" />
              )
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
