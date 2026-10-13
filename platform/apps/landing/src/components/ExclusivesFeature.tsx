'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState, type KeyboardEvent } from 'react'

import { Entry } from './Entry'
import { WhatsAppIcon } from './icons'
import type { ProjectView } from './view'

type Labels = {
  title: string
  exclusives: string
  viewing: string
  whatsapp: string
  photo: string
  plateNo: string[]
  ofCollection: string
  show: string[]
}

const scriptOf = (text: string) => (/[؀-ۿ]/.test(text) ? 'ar' : 'en')

/**
 * The first viewport: one exclusive as a numbered plate. Choosing a plate
 * turns the page: the photograph wipes in from the reading edge while the
 * entry re-sets.
 */
export function ExclusivesFeature({ items, labels }: { items: ProjectView[]; labels: Labels }) {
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
    <section id="exclusives" aria-labelledby="exclusives-title" className="feature">
      <h1 id="exclusives-title" className="visually-hidden">
        {labels.title}
      </h1>

      <figure key={`p${index}`} className="feature__plate dapple turn">
        {p.image && (
          <Image src={p.image.src} width={p.image.width} height={p.image.height} alt={p.image.alt} sizes="(max-width: 900px) 100vw, 58vw" priority={index === 0} />
        )}
        <figcaption>
          {labels.plateNo[index]} {labels.ofCollection}
          <span className="cap-extra"> · {labels.photo}</span>
        </figcaption>
      </figure>

      <div className="feature__entry">
        <span key={`s${index}`} className="perf turn-perf" aria-hidden />
        <div key={`e${index}`} className="feature__body settle">
          <h2 className="feature__name display">{p.name}</h2>
          {p.alt && (
            <p className="feature__alt" lang={scriptOf(p.alt)}>
              {p.alt}
            </p>
          )}
          <p className="feature__meta">{[p.island, p.developer].filter(Boolean).join(' · ')}</p>
          <p className="feature__summary">{p.summary}</p>
          <Entry facts={p.entry} />
        </div>

        <div className="feature__foot">
          <div className="feature__actions">
            <Link className="btn btn--action" href={`${p.href}#advisor`}>
              {labels.viewing}
            </Link>
            {p.waHref && (
              <a className="btn btn--line" href={p.waHref} target="_blank" rel="noopener">
                <WhatsAppIcon />
                {labels.whatsapp}
              </a>
            )}
          </div>
          {total > 1 && (
            <div className="plates" role="group" aria-label={labels.exclusives} onKeyDown={onKey}>
              {items.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={i === index}
                  aria-label={labels.show[i]}
                  tabIndex={i === index ? 0 : -1}
                  onClick={() => setIndex(i)}
                >
                  <span className="plates__no">{String(i + 1).padStart(2, '0')}</span>
                  <span className="plates__name">{item.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
