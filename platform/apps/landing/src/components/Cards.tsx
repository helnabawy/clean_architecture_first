import Image from 'next/image'
import Link from 'next/link'

import { t } from '@/lib/i18n'
import type { Locale } from '@/lib/types'
import { BuildingIcon, PinIcon } from './icons'
import type { ListingView, ProjectView } from './view'

/**
 * The reference's project card: image with a deeper top corner, a name in
 * tracked caps, developer and place on icon lines, then two facts as tinted
 * chips. Used by both Exclusives and Latest Projects; the badge is what
 * distinguishes them. Buy and rent listings reuse it with their own badge.
 */
export function Cards({
  items,
  locale,
  badge,
}: {
  items: (ProjectView | ListingView)[]
  locale: Locale
  /** `status` prints each project's own status as a pill, as the Latest Projects rail does; `own` prints a listing's badge. */
  badge?: 'status' | 'exclusive' | 'own' | false
}) {
  const d = t(locale)
  if (!items.length) return null

  return (
    <ul className="cards">
      {items.map((p) => {
        const facts = p.row.filter((f) => f.label !== d.status).slice(0, 2)
        const label =
          badge === 'exclusive'
            ? d.exclusive
            : badge === 'status'
              ? p.row.find((f) => f.label === d.status)?.value
              : badge === 'own' && 'badge' in p
                ? p.badge
                : null
        // The Exclusives badge already says it, so the tag would only repeat it.
        const tags = 'tags' in p ? p.tags.filter((tag) => !(badge === 'exclusive' && tag === d.exclusive)) : []

        return (
          <li key={p.id} className="card">
            <figure className="card__figure">
              {p.image ? (
                <Image
                  src={p.image.src}
                  alt={p.image.alt || p.name}
                  width={p.image.width}
                  height={p.image.height}
                  sizes="(max-width: 760px) 100vw, (max-width: 1100px) 50vw, 33vw"
                />
              ) : null}
              {label && <figcaption className="card__badge">{label}</figcaption>}
            </figure>

            <div className="card__body">
              <h3 className="card__name">
                {p.href ? <Link href={p.href}>{p.name}</Link> : p.name}
              </h3>

              <div className="card__meta">
                {p.developer && (
                  <span>
                    <BuildingIcon />
                    {p.developer}
                  </span>
                )}
                {p.island && (
                  <span>
                    <PinIcon />
                    {p.island}
                  </span>
                )}
              </div>

              {tags.length > 0 && (
                <ul className="card__tags">
                  {tags.map((tag) => (
                    <li key={tag} className={tag === d.exclusive ? 'card__tag card__tag--mark' : 'card__tag'}>
                      {tag}
                    </li>
                  ))}
                </ul>
              )}

              {facts.length > 0 && (
                <dl className="card__facts">
                  {facts.map((f) => (
                    <div key={f.label}>
                      <dt>{f.label}</dt>
                      <dd>{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
