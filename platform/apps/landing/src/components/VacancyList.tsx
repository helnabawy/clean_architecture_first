'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'

import { ArrowIcon } from './icons'

export type VacancyItem = {
  slug: string
  title: string
  href: string
  team: string | null
  summary: string | null
  experience: string | null
  workplace: { key: string; label: string }
  employment: string
  locations: { key: string; label: string }[]
}

type Labels = {
  filters: string
  all: string
  team: string
  location: string
  workplace: string
  experience: string
  employment: string
  /** Plain strings, so the labels can cross from the server; `{n}` is the number of roles. */
  count: { one: string; other: string }
  clear: string
  noMatch: string
}

type Filters = { team: string; location: string; workplace: string }
const NONE: Filters = { team: '', location: '', workplace: '' }

function Group({
  label,
  all,
  options,
  value,
  onChange,
}: {
  label: string
  all: string
  options: { key: string; label: string }[]
  value: string
  onChange: (key: string) => void
}) {
  if (options.length < 2) return null
  return (
    <div className="vacancies__group" role="group" aria-label={label}>
      <span className="label" aria-hidden>
        {label}
      </span>
      <div className="vacancies__pills">
        {[{ key: '', label: all }, ...options].map((o) => (
          <button key={o.key} type="button" className="pill" aria-pressed={value === o.key} onClick={() => onChange(o.key)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

/** Filterable register of open roles. Filtering is in the page: a handful of roles needs no round trip. */
export function VacancyList({ items, labels }: { items: VacancyItem[]; labels: Labels }) {
  const [f, setF] = useState<Filters>(NONE)

  const options = useMemo(() => {
    const uniq = (list: { key: string; label: string }[]) => [...new Map(list.map((o) => [o.key, o])).values()]
    return {
      team: uniq(items.filter((i) => i.team).map((i) => ({ key: i.team!, label: i.team! }))),
      location: uniq(items.flatMap((i) => i.locations)),
      workplace: uniq(items.map((i) => i.workplace)),
    }
  }, [items])

  const shown = items.filter(
    (i) =>
      (!f.team || i.team === f.team) &&
      (!f.location || i.locations.some((l) => l.key === f.location)) &&
      (!f.workplace || i.workplace.key === f.workplace),
  )
  const filtered = f.team || f.location || f.workplace

  return (
    <div className="vacancies">
      <div className="vacancies__filters" role="region" aria-label={labels.filters}>
        <Group label={labels.team} all={labels.all} options={options.team} value={f.team} onChange={(team) => setF({ ...f, team })} />
        <Group label={labels.location} all={labels.all} options={options.location} value={f.location} onChange={(location) => setF({ ...f, location })} />
        <Group label={labels.workplace} all={labels.all} options={options.workplace} value={f.workplace} onChange={(workplace) => setF({ ...f, workplace })} />
      </div>
      <p className="vacancies__count" role="status" aria-live="polite">
        {shown.length === 1 ? labels.count.one : labels.count.other.replace('{n}', String(shown.length))}
      </p>
      {shown.length > 0 ? (
        <ol className="roles">
          {shown.map((j) => (
            <li key={j.slug}>
              <Link href={j.href}>
                <span className="roles__title">
                  {j.team && <span className="label">{j.team}</span>}
                  <span className="roles__name display">{j.title}</span>
                  {j.summary && <span className="roles__summary">{j.summary}</span>}
                </span>
                <dl className="roles__facts">
                  {j.experience && (
                    <div>
                      <dt className="label">{labels.experience}</dt>
                      <dd>{j.experience}</dd>
                    </div>
                  )}
                  <div>
                    <dt className="label">{labels.location}</dt>
                    <dd>{j.locations.map((l) => l.label).join(' · ')}</dd>
                  </div>
                  <div>
                    <dt className="label">{labels.workplace}</dt>
                    <dd>{j.workplace.label}</dd>
                  </div>
                </dl>
                <ArrowIcon />
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        filtered && (
          <div className="vacancies__empty">
            <p>{labels.noMatch}</p>
            <button type="button" className="btn btn--line btn--small" onClick={() => setF(NONE)}>
              {labels.clear}
            </button>
          </div>
        )
      )}
    </div>
  )
}
