import Image from 'next/image'
import Link from 'next/link'

import type { Locale } from '@/lib/types'
import type { Picture } from './view'

export type MosaicTile = {
  id: number | string
  name: string
  href: string
  image: Picture | null
}

/**
 * The area wall: an uneven grid where the second tile runs two rows tall and
 * the fourth two columns wide, as the reference lays it out. It collapses to an
 * even wall below 960px, where the spans only make the tiles too small to read.
 */
export function Mosaic({ tiles }: { tiles: MosaicTile[]; locale: Locale }) {
  if (!tiles.length) return null

  return (
    <ul className="mosaic">
      {tiles.map((a) => (
        <li key={a.id} className="mosaic__tile">
          <Link className="mosaic__link" href={a.href}>
            {a.image && (
              <Image
                src={a.image.src}
                alt={a.image.alt || a.name}
                width={a.image.width}
                height={a.image.height}
                sizes="(max-width: 480px) 100vw, (max-width: 960px) 50vw, 33vw"
              />
            )}
            <h3 className="mosaic__name">{a.name}</h3>
          </Link>
        </li>
      ))}
    </ul>
  )
}
