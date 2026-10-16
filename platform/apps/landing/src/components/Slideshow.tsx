'use client'

import Image from 'next/image'
import { useCallback, useEffect, useState } from 'react'

type Slide = { src: string; alt: string; width: number; height: number }

/**
 * One photograph at a time with a thumbnail strip under it, as the live site's
 * About page shows its event photos. Advances every five seconds, and stops for
 * good once the visitor takes over — or never starts, under reduced motion.
 */
export function Slideshow({ slides, label }: { slides: Slide[]; label: string }) {
  const [at, setAt] = useState(0)
  const [auto, setAuto] = useState(true)
  const [hover, setHover] = useState(false)
  const n = slides.length

  const go = useCallback((i: number) => setAt(((i % n) + n) % n), [n])
  const pick = (i: number) => {
    setAuto(false)
    go(i)
  }

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setAuto(false)
  }, [])

  useEffect(() => {
    if (!auto || hover || n < 2) return
    const timer = window.setTimeout(() => go(at + 1), 5000)
    return () => window.clearTimeout(timer)
  }, [at, auto, hover, n, go])

  return (
    <div
      className="slideshow"
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') pick(at + (document.dir === 'rtl' ? -1 : 1))
        if (e.key === 'ArrowLeft') pick(at + (document.dir === 'rtl' ? 1 : -1))
      }}
    >
      <div className="slideshow__stage">
        <div className="slideshow__track" style={{ transform: `translateX(${at * -100}%)` }}>
          {slides.map((s, i) => (
            <figure
              key={s.src}
              className="slideshow__slide"
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${n}`}
              aria-hidden={i !== at}
            >
              <Image src={s.src} alt={s.alt} width={s.width} height={s.height} sizes="(max-width: 1200px) 100vw, 1200px" priority={i === 0} />
            </figure>
          ))}
        </div>
        {n > 1 && (
          <>
            <button type="button" className="slideshow__arrow slideshow__arrow--prev" onClick={() => pick(at - 1)} aria-label="Previous slide">
              <Chevron />
            </button>
            <button type="button" className="slideshow__arrow slideshow__arrow--next" onClick={() => pick(at + 1)} aria-label="Next slide">
              <Chevron />
            </button>
          </>
        )}
      </div>
      {n > 1 && (
        <ul className="slideshow__thumbs">
          {slides.map((s, i) => (
            <li key={s.src}>
              <button type="button" onClick={() => pick(i)} aria-label={`Show slide ${i + 1}`} aria-current={i === at}>
                <Image src={s.src} alt="" width={s.width} height={s.height} sizes="200px" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function Chevron() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M9 5l7 7-7 7" />
    </svg>
  )
}
