import Image from 'next/image'
import Link from 'next/link'
import type { CSSProperties } from 'react'

import { ArrowIcon } from './icons'
import type { ProjectView } from './view'

type Labels = { plan: string; size: string }

/**
 * Projects berthed side by side: a register an investor can scan in seconds.
 * Every row draws its payment plan and size range on rulers shared by the
 * whole list, so rows compare honestly at a glance.
 */
export function Mooring({ items, labels }: { items: ProjectView[]; labels: Labels }) {
  const maxSize = Math.max(...items.map((p) => p.sizeRange?.[1] ?? 0), 1)
  return (
    <ul className="mooring">
      {items.map((p) => (
        <li key={p.id} style={{ '--paint': p.paint ?? undefined } as CSSProperties}>
          <Link href={p.href}>
            <h3 className="mooring__name sign">
              {p.name}
              <ArrowIcon />
            </h3>
            <dl className="mooring__facts">
              {p.rowFacts.map((f) => (
                <div key={f.label}>
                  <dt className="label">{f.label}</dt>
                  <dd className="figures">{f.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mooring__rulers">
              {p.plan.length > 0 && (
                <div className="minirule">
                  <span className="label">
                    {labels.plan} <span className="figures">{p.plan.map((m) => m.percent).join('/')}</span>
                  </span>
                  <span className="minirule__track" aria-hidden>
                    {p.plan.map((m, i) => (
                      <span key={i} className="minirule__seg" style={{ flex: `${m.percent} 1 0` }} />
                    ))}
                  </span>
                </div>
              )}
              {p.sizeRange && (
                <div className="minirule">
                  <span className="label">
                    {labels.size} <span className="figures">{p.sizeLabel}</span>
                  </span>
                  <span className="minirule__track minirule__track--size" aria-hidden>
                    <span
                      className="minirule__range"
                      style={{
                        insetInlineStart: `${(p.sizeRange[0] / maxSize) * 100}%`,
                        width: `max(6px, ${((p.sizeRange[1] - p.sizeRange[0]) / maxSize) * 100}%)`,
                      }}
                    />
                  </span>
                </div>
              )}
            </div>
            <div className="mooring__thumb">
              {p.image && <Image src={p.image.src} width={p.image.width} height={p.image.height} alt="" sizes="184px" />}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  )
}
