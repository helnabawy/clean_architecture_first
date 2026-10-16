import Image from 'next/image'
import Link from 'next/link'

import { t } from '@/lib/i18n'
import type { Developer, Locale } from '@/lib/types'
import { ArrowIcon } from './icons'
import { localePath } from './links'
import { picture } from './view'

/**
 * The developer register: each mark on its own white plate so wordmarks and
 * monograms read at one weight, then the name, the answer-first summary and
 * how many of their projects the agency lists.
 */
export function DeveloperCards({ developers, counts, locale }: { developers: Developer[]; counts: Map<number, number>; locale: Locale }) {
  const d = t(locale)
  if (!developers.length) return null

  return (
    <ul className="devs">
      {developers.map((dev) => {
        const logo = picture(dev.logo, 'thumb')
        const href = localePath(`/developers/${dev.slug}`, locale)
        const count = counts.get(dev.id) ?? 0
        return (
          <li key={dev.id} className="dev">
            <span className="dev__mark" aria-hidden>
              {logo ? <Image src={logo.src} width={logo.width} height={logo.height} alt="" sizes="(max-width: 760px) 100vw, 420px" /> : <span className="dev__initial display">{dev.name.slice(0, 1)}</span>}
            </span>
            <div className="dev__body">
              <h2 className="dev__name">
                <Link href={href}>{dev.name}</Link>
              </h2>
              {dev.summary && <p className="dev__summary">{dev.summary}</p>}
              <p className="dev__foot">
                {count > 0 && <span>{d.projectsCount(count)}</span>}
                <ArrowIcon />
              </p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
