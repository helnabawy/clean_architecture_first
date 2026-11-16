import Image from 'next/image'
import Link from 'next/link'

import { InstantSearchForm } from '@/components/InstantSearchForm'
import { t } from '@/lib/i18n'
import type { Site } from '@/lib/site'
import { localePath } from './links'
import { SearchIcon } from './icons'
import { TwoTone } from './TwoTone'
import type { Picture } from './view'

export type HeroAction = { label: string; href: string }

/**
 * The first viewport: the skyline bleeding to the page edges and dissolving
 * into white, the display line across it, and the search pill crossing the
 * photograph's lower third.
 */
export function Hero({
  site,
  title,
  subtitle,
  photo,
  actions = [],
  showSearch = false,
  types = [],
  heading = 'h1',
}: {
  site: Site
  title: string
  subtitle?: string | null
  photo?: Picture | null
  actions?: HeroAction[]
  showSearch?: boolean
  types?: string[]
  heading?: 'h1' | 'h2'
}) {
  const H = heading

  return (
    <section className="hero">
      {photo && (
        <div className="hero__photo">
          <Image src={photo.src} alt={photo.alt} fill priority sizes="100vw" />
        </div>
      )}
      <div className="wrap">
        <H className="hero__title display">
          <TwoTone text={title} />
        </H>
        {subtitle && <p className="hero__sub">{subtitle}</p>}

        {actions.length > 0 && (
          <div className="hero__actions">
            {actions.map((a, i) => (
              <Link key={a.href} className={`btn ${i === 0 ? 'btn--action' : 'btn--line'}`} href={a.href}>
                {a.label}
              </Link>
            ))}
          </div>
        )}

        {showSearch && <SearchBar site={site} types={types} />}
      </div>
    </section>
  )
}

/**
 * A plain GET form, so the search works before any JavaScript loads and the
 * result is a shareable URL. It filters the projects index, which is what this
 * site actually holds.
 */
export function SearchBar({
  site,
  types = [],
  exclusive = false,
  view,
  query = '',
  selectedType = '',
  selectedStatus = '',
  instant = false,
}: {
  site: Site
  types?: string[]
  exclusive?: boolean
  /** Carried through the search so the results keep the chosen layout */
  view?: string
  query?: string
  selectedType?: string
  selectedStatus?: string
  /** Re-run the search as the visitor types (debounced) — for the projects index itself, where results sit under the box */
  instant?: boolean
}) {
  const d = t(site.locale)
  const statuses = ['off-plan', 'under-construction', 'ready'] as const
  const Form = instant ? InstantSearchForm : 'form'
  const formProps = instant ? { query } : {}

  return (
    <Form className="searchbar" action={localePath('/projects', site.locale)} method="get" role="search" {...formProps}>
      {exclusive && <input type="hidden" name="exclusive" value="1" />}
      {view && <input type="hidden" name="view" value={view} />}
      <span className="visually-hidden" id="search-legend">
        {d.search.legend}
      </span>

      <div className="searchbar__field">
        <label className="visually-hidden" htmlFor="q">
          {d.search.where}
        </label>
        <input id="q" name="q" type="search" placeholder={d.search.wherePlaceholder} autoComplete="off" defaultValue={query} />
      </div>

      <div className="searchbar__field">
        <label className="visually-hidden" htmlFor="type">
          {d.search.type}
        </label>
        <select id="type" name="type" defaultValue={selectedType}>
          <option value="">{d.search.anyType}</option>
          {types.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </select>
      </div>

      <div className="searchbar__field">
        <label className="visually-hidden" htmlFor="status">
          {d.search.status}
        </label>
        <select id="status" name="status" defaultValue={selectedStatus}>
          <option value="">{d.search.anyStatus}</option>
          {statuses.map((v) => (
            <option key={v} value={v}>
              {d.statuses[v]}
            </option>
          ))}
        </select>
      </div>

      <button className="btn btn--action searchbar__go" type="submit">
        <SearchIcon />
        {d.search.submit}
      </button>
    </Form>
  )
}
