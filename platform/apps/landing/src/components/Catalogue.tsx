import Image from 'next/image'
import Link from 'next/link'

import { ArrowIcon } from './icons'
import type { ProjectView } from './view'

/** The collection index: numbered entries an investor can scan in seconds. Listings draw it too, as the list view. */
export function Catalogue({ items }: { items: Pick<ProjectView, 'id' | 'href' | 'image' | 'name' | 'island' | 'developer' | 'row'>[] }) {
  return (
    <ol className="catalogue">
      {items.map((p) => (
        <li key={p.id}>
          <Link href={p.href}>
            <span className="catalogue__thumb">
              {p.image && <Image src={p.image.src} width={p.image.width} height={p.image.height} alt="" sizes="200px" />}
            </span>
            <span className="catalogue__title">
              <span className="catalogue__name display">{p.name}</span>
              <span className="catalogue__place">{[p.island, p.developer].filter(Boolean).join(' · ')}</span>
            </span>
            <dl className="catalogue__facts">
              {p.row.map((f) => (
                <div key={f.label}>
                  <dt className="label">{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
            <ArrowIcon />
          </Link>
        </li>
      ))}
    </ol>
  )
}
