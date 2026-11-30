'use client'

import Image from 'next/image'
import { useId, useRef, useState, type KeyboardEvent } from 'react'

import type { Picture } from '../view'

export type UnitRow = {
  key: string
  name: string
  category: string | null
  area: string | null
  plot: string | null
  units: string | null
  price: string | null
  image: Picture | null
  plan: Picture | null
  /** "Show Inland villa, 4 bedrooms", for the row's button */
  showLabel: string
}

type Labels = {
  unit: string
  area: string
  plot: string
  units: string
  from: string
  render: string
  floorPlan: string
  noPlan: string
}

/**
 * The developer's unit schedule as a real table, so search engines and screen
 * readers get every figure, with one row at a time shown beside it. Arrow keys
 * move between rows; the plate swaps between the render and the floor plan.
 */
export function UnitRegister({ rows, labels, caption }: { rows: UnitRow[]; labels: Labels; caption: string }) {
  const id = useId()
  const [active, setActive] = useState(0)
  const [view, setView] = useState<'render' | 'plan'>('render')
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const row = rows[active]!
  const shown = view === 'plan' && row.plan ? row.plan : (row.image ?? row.plan)
  const showsPlan = shown === row.plan && Boolean(row.plan)
  const hasPlot = rows.some((r) => r.plot)
  const hasUnits = rows.some((r) => r.units)
  /* With no render or plan for any type there is nothing to preview: the table takes the full width. */
  const hasPlate = rows.some((r) => r.image || r.plan)

  function choose(i: number, focus = false) {
    setActive(i)
    if (focus) buttons.current[i]?.focus()
  }

  function onKey(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    const next = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? rows.length - 1 : null
    if (next == null) return
    e.preventDefault()
    choose((next + rows.length) % rows.length, true)
  }

  let lastCategory: string | null = null

  return (
    <div className={`units${hasPlate ? '' : ' units--table'}`}>
      <div className="units__table">
        <table>
          <caption className="visually-hidden">{caption}</caption>
          <thead>
            <tr>
              <th scope="col">{labels.unit}</th>
              <th scope="col">{labels.area}</th>
              {hasPlot && <th scope="col">{labels.plot}</th>}
              {hasUnits && <th scope="col">{labels.units}</th>}
              <th scope="col">{labels.from}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const heading = r.category && r.category !== lastCategory ? r.category : null
              lastCategory = r.category
              return [
                heading ? (
                  <tr key={`${r.key}-group`} className="units__group">
                    <th scope="colgroup" colSpan={3 + Number(hasPlot) + Number(hasUnits)}>
                      {heading}
                    </th>
                  </tr>
                ) : null,
                <tr key={r.key} className={i === active ? 'is-active' : undefined}>
                  <th scope="row">
                    <button
                      type="button"
                      ref={(el) => {
                        buttons.current[i] = el
                      }}
                      aria-pressed={i === active}
                      aria-controls={hasPlate ? `${id}-plate` : undefined}
                      aria-label={r.showLabel}
                      tabIndex={i === active ? 0 : -1}
                      onClick={() => choose(i)}
                      onKeyDown={(e) => onKey(e, i)}
                    >
                      {r.name}
                    </button>
                  </th>
                  <td data-label={labels.area}>{r.area ?? '—'}</td>
                  {hasPlot && <td data-label={labels.plot}>{r.plot ?? '—'}</td>}
                  {hasUnits && <td data-label={labels.units}>{r.units ?? '—'}</td>}
                  <td data-label={labels.from} className="units__price">
                    {r.price ?? '—'}
                  </td>
                </tr>,
              ]
            })}
          </tbody>
        </table>
      </div>

      {hasPlate && (
      <figure id={`${id}-plate`} className="units__plate" aria-live="polite">
        <div className={`units__frame${showsPlan ? ' units__frame--plan' : ''}`}>
          {shown ? (
            <Image
              key={shown.src}
              src={shown.src}
              width={shown.width}
              height={shown.height}
              alt={shown.alt || `${row.name} · ${showsPlan ? labels.floorPlan : labels.render}`}
              sizes="(max-width: 960px) 100vw, 42vw"
            />
          ) : (
            <p className="units__empty">{labels.noPlan}</p>
          )}
        </div>
        <figcaption>
          <span className="units__name">{row.name}</span>
          {row.image && row.plan && (
            <span className="units__toggle" role="group" aria-label={row.name}>
              <button type="button" aria-pressed={!showsPlan} onClick={() => setView('render')}>
                {labels.render}
              </button>
              <button type="button" aria-pressed={showsPlan} onClick={() => setView('plan')}>
                {labels.floorPlan}
              </button>
            </span>
          )}
        </figcaption>
      </figure>
      )}
    </div>
  )
}
