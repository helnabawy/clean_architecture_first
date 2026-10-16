'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

import { Chevron } from './Slideshow'

/**
 * Partner marks in a sliding row with arrows and dots, as on the live site.
 * Native scroll-snap does the moving, so touch and trackpad swipes work for
 * free; the timer only nudges it along until the visitor takes over.
 */
export function LogoCarousel({ items, label }: { items: { key: string | number; node: ReactNode }[]; label: string }) {
  const rail = useRef<HTMLUListElement>(null)
  const [page, setPage] = useState(0)
  const [pages, setPages] = useState(1)
  const [auto, setAuto] = useState(true)

  useEffect(() => {
    const el = rail.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setAuto(false)
    const measure = () => {
      setPages(Math.max(1, Math.round(el.scrollWidth / el.clientWidth)))
      setPage(Math.round(Math.abs(el.scrollLeft) / el.clientWidth))
    }
    measure()
    el.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      el.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
    }
  }, [])

  const to = (p: number) => {
    const el = rail.current
    if (!el) return
    const next = ((p % pages) + pages) % pages
    const dir = getComputedStyle(el).direction === 'rtl' ? -1 : 1
    el.scrollTo({ left: dir * next * el.clientWidth, behavior: 'smooth' })
  }
  const pick = (p: number) => {
    setAuto(false)
    to(p)
  }

  useEffect(() => {
    if (!auto || pages < 2) return
    const timer = window.setTimeout(() => to(page + 1), 3500)
    return () => window.clearTimeout(timer)
  })

  return (
    <div
      className="logorail"
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setAuto(false)}
      onFocus={() => setAuto(false)}
    >
      <button type="button" className="logorail__arrow logorail__arrow--prev" onClick={() => pick(page - 1)} aria-label="Previous">
        <Chevron />
      </button>
      <ul ref={rail} className="logorail__track">
        {items.map((it) => (
          <li key={it.key}>{it.node}</li>
        ))}
      </ul>
      <button type="button" className="logorail__arrow logorail__arrow--next" onClick={() => pick(page + 1)} aria-label="Next">
        <Chevron />
      </button>
      {pages > 1 && (
        <div className="logorail__dots">
          {Array.from({ length: pages }, (_, i) => (
            <button key={i} type="button" onClick={() => pick(i)} aria-label={`Page ${i + 1}`} aria-current={i === page} />
          ))}
        </div>
      )}
    </div>
  )
}
