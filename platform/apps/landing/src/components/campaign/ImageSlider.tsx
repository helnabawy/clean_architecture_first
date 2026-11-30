'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'

import { Chevron } from '../Slideshow'

export type Slide = { src: string; width: number; height: number; alt: string; caption: string }

/**
 * Full-bleed renders, one at a time across the whole width. The track is a
 * native scroll-snap row, so it swipes on a phone and scrolls with a trackpad
 * before any script runs; the arrows, keys and counter only steer it.
 */
export function ImageSlider({ slides, label, labels }: { slides: Slide[]; label: string; labels: { prev: string; next: string } }) {
  const track = useRef<HTMLDivElement>(null)
  const items = useRef<(HTMLElement | null)[]>([])
  const [at, setAt] = useState(0)
  const n = slides.length

  /* The slide most in view is the current one, however the visitor got there. */
  useEffect(() => {
    const root = track.current
    if (!root) return
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setAt(Number((e.target as HTMLElement).dataset.index))
      },
      { root, threshold: 0.6 },
    )
    items.current.forEach((el) => el && seen.observe(el))
    return () => seen.disconnect()
  }, [n])

  function go(i: number) {
    const target = items.current[(i + n) % n]
    const root = track.current
    if (!target || !root) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // Centre the slide inside the track only (scrollIntoView would also move the page).
    // Measured from the boxes on screen, so it holds in right-to-left too.
    const t = target.getBoundingClientRect()
    const r = root.getBoundingClientRect()
    root.scrollBy({ left: t.left + t.width / 2 - (r.left + r.width / 2), behavior: reduce ? 'auto' : 'smooth' })
  }

  const rtl = () => track.current?.closest('[dir="rtl"]') != null || document.dir === 'rtl'

  return (
    <div
      className="slider"
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
        e.preventDefault()
        const forward = (e.key === 'ArrowRight') !== rtl()
        go(at + (forward ? 1 : -1))
      }}
    >
      <div className="slider__track" ref={track} tabIndex={0}>
        {slides.map((s, i) => (
          <figure
            key={s.src}
            ref={(el) => {
              items.current[i] = el
            }}
            data-index={i}
            className={`slider__slide${i === at ? ' is-current' : ''}`}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${n}`}
          >
            <div className="slider__frame">
              <Image src={s.src} alt={s.alt} width={s.width} height={s.height} sizes="100vw" quality={90} />
            </div>
            {s.caption && <figcaption>{s.caption}</figcaption>}
          </figure>
        ))}
      </div>
      {n > 1 && (
        <div className="wrap slider__bar">
          <p className="slider__count" aria-live="polite">
            <span>{String(at + 1).padStart(2, '0')}</span> / {String(n).padStart(2, '0')}
          </p>
          <div className="slider__progress" aria-hidden>
            <span style={{ inlineSize: `${((at + 1) / n) * 100}%` }} />
          </div>
          <div className="slider__arrows">
            <button type="button" className="slider__arrow slider__arrow--prev" onClick={() => go(at - 1)} aria-label={labels.prev}>
              <Chevron />
            </button>
            <button type="button" className="slider__arrow" onClick={() => go(at + 1)} aria-label={labels.next}>
              <Chevron />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
