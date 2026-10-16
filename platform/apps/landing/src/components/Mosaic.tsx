import Image from 'next/image'
import Link from 'next/link'

import { t } from '@/lib/i18n'
import type { Locale } from '@/lib/types'
import type { Picture } from './view'

export type MosaicTile = {
  id: number | string
  name: string
  href: string
  image: Picture | null
  count: number
}

/**
 * The area wall: an uneven grid where the second tile runs two rows tall and
 * the fourth two columns wide, as the reference lays it out. It collapses to an
 * even wall below 960px, where the spans only make the tiles too small to read.
 */
export function Mosaic({ tiles, locale }: { tiles: MosaicTile[]; locale: Locale }) {
  const d = t(locale)
  if (!tiles.length) return null

  return (
    <ul className="mosaic">
      {tiles.map((a) => (
        <li key={a.id} className="mosaic__tile">
          {a.image && (
            <Image
              src={a.image.src}
              alt={a.image.alt || a.name}
              width={a.image.width}
              height={a.image.height}
              sizes="(max-width: 480px) 100vw, (max-width: 960px) 50vw, 33vw"
            />
          )}
          <h3 className="mosaic__name">
            <Link href={a.href}>{a.name}</Link>
            {/* An area with nothing listed yet says nothing — a "0 projects" tile
                advertises the section's own emptiness. The slot is still rendered
                so every title in a row sits on the same baseline. */}
            <span className="mosaic__count">{a.count > 0 ? d.projectsCount(a.count) : ''}</span>
          </h3>
        </li>
      ))}
    </ul>
  )
}
