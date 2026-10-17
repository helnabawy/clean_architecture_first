'use client'

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

import { Chevron } from './Slideshow'

/**
 * A row of review cards that scrolls sideways, snapping card by card, with one
 * dot per screenful under it between a back and a forward arrow. How many
 * cards fit is left to CSS; the dots are counted from what actually fits, so
 * they stay right at every width and in either reading direction.
 */
export function ReviewSlider({
  children,
  label,
  dotLabel,
  prevLabel,
  nextLabel,
}: {
  children: ReactNode
  label: string
  dotLabel: string
  prevLabel: string
  nextLabel: string
}) {
  const track = useRef<HTMLUListElement>(null)
  const [pages, setPages] = useState(1)
  const [at, setAt] = useState(0)
  const n = Children.count(children)

  const measure = useCallback(() => {
    const el = track.current
    const card = el?.firstElementChild as HTMLElement | null
    if (!el || !card) return
    const perView = Math.max(1, Math.round(el.clientWidth / card.offsetWidth))
    const total = Math.max(1, Math.ceil(n / perView))
    const room = el.scrollWidth - el.clientWidth
    setPages(total)
    // scrollLeft runs negative in RTL; its distance from the start is what counts.
    setAt(room > 0 ? Math.round((Math.abs(el.scrollLeft) / room) * (total - 1)) : 0)
  }, [n])

  useEffect(() => {
    const el = track.current
    if (!el) return
    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(el)
    el.addEventListener('scroll', measure, { passive: true })
    return () => {
      resize.disconnect()
      el.removeEventListener('scroll', measure)
    }
  }, [measure])

  const go = (page: number) => {
    const el = track.current
    if (!el || pages < 2 || page < 0 || page >= pages) return
    const rtl = getComputedStyle(el).direction === 'rtl'
    const left = (page / (pages - 1)) * (el.scrollWidth - el.clientWidth)
    el.scrollTo({ left: rtl ? -left : left, behavior: 'smooth' })
  }

  return (
    <div className="reviews__slider" role="region" aria-roledescription="carousel" aria-label={label}>
      <ul ref={track} className="reviews__list" tabIndex={0}>
        {children}
      </ul>
      {pages > 1 && (
        <div className="reviews__controls">
          <button type="button" className="reviews__arrow reviews__arrow--prev" onClick={() => go(at - 1)} disabled={at === 0} aria-label={prevLabel}>
            <Chevron />
          </button>
          <div className="reviews__dots">
            {Array.from({ length: pages }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => go(i)}
                aria-label={`${dotLabel} ${i + 1} / ${pages}`}
                aria-current={i === at}
              />
            ))}
          </div>
          <button
            type="button"
            className="reviews__arrow reviews__arrow--next"
            onClick={() => go(at + 1)}
            disabled={at === pages - 1}
            aria-label={nextLabel}
          >
            <Chevron />
          </button>
        </div>
      )}
    </div>
  )
}
