'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState, type CSSProperties, type KeyboardEvent } from 'react'

import { ArrowIcon, WhatsAppIcon } from './icons'
import type { Picture, ProjectView } from './view'
import { Waterline } from './Waterline'

type Labels = {
  title: string
  exclusives: string
  openProject: string
  whatsapp: string
  render: string
  show: string[]
}

const scriptOf = (text: string) => (/[؀-ۿ]/.test(text) ? 'ar' : 'en')

function Hatch({ image, caption, priority, className }: { image: Picture; caption: string; priority?: boolean; className?: string }) {
  return (
    <figure className={className}>
      <div className="hatch">
        <Image src={image.src} width={image.width} height={image.height} alt={image.alt} sizes="(max-width: 860px) 92vw, 34vw" priority={priority} />
      </div>
      <figcaption className="hatch-caption">{caption}</figcaption>
    </figure>
  )
}

/**
 * The first viewport: one exclusive at a time, painted in its island's colour,
 * its name signwritten on both bows. Choosing a hull number repaints the hull
 * and re-stencils the waterline.
 */
export function ExclusivesHull({ items, labels }: { items: ProjectView[]; labels: Labels }) {
  const [index, setIndex] = useState(0)
  const p = items[index]!
  const total = items.length

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    const forward = (e.key === 'ArrowRight') !== (document.dir === 'rtl')
    const next = (index + (forward ? 1 : -1) + total) % total
    setIndex(next)
    ;(e.currentTarget.querySelectorAll('button')[next] as HTMLButtonElement | undefined)?.focus()
  }

  return (
    <section
      id="exclusives"
      aria-labelledby="exclusives-title"
      className="hull painted"
      style={{ '--paint': p.paint ?? undefined } as CSSProperties}
    >
      <h1 id="exclusives-title" className="visually-hidden">
        {labels.title}
      </h1>
      <div className="wrap hull__grid">
        <div className="hull__namebox">
          <h2 key={`n${index}`} className="hull__name sign swap">
            {p.name}
          </h2>
        </div>

        <div className="hull__side">
          {total > 1 && (
            <div className="hullno" role="group" aria-label={labels.exclusives} onKeyDown={onKey}>
              {items.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  className="figures"
                  aria-pressed={i === index}
                  aria-label={labels.show[i]}
                  tabIndex={i === index ? 0 : -1}
                  onClick={() => setIndex(i)}
                >
                  {String(i + 1).padStart(2, '0')}
                </button>
              ))}
            </div>
          )}
          {p.alt && (
            <p key={`a${index}`} className="hull__alt sign swap" lang={scriptOf(p.alt)}>
              {p.alt}
            </p>
          )}
          {p.image && <Hatch key={`i${index}`} className="swap hatch--wide" image={p.image} caption={labels.render} priority={index === 0} />}
        </div>

        <div key={`c${index}`} className="hull__copy swap">
          <p className="hull__summary">{p.summary}</p>
          <div className="hull__actions">
            {p.waHref && (
              <a className="btn btn--action" href={p.waHref} target="_blank" rel="noopener">
                <WhatsAppIcon />
                {labels.whatsapp}
              </a>
            )}
            <Link className="btn btn--line" href={p.href}>
              {labels.openProject}
              <ArrowIcon />
            </Link>
          </div>
        </div>
      </div>
      <Waterline facts={p.heroFacts} swapKey={index} />
      {p.image && (
        <div className="wrap hatch--narrow-wrap">
          <Hatch key={`m${index}`} className="swap hatch--narrow" image={p.image} caption={labels.render} />
        </div>
      )}
    </section>
  )
}
