import Image from 'next/image'
import Link from 'next/link'

import { t } from '@/lib/i18n'
import type { Locale, Post } from '@/lib/types'
import { localePath } from './links'
import { postCover } from './view'

/** Blog articles on the project card's frame: cover, date, title and excerpt. */
export function PostCards({ posts, locale }: { posts: Post[]; locale: Locale }) {
  const d = t(locale)
  if (!posts.length) return null

  return (
    <ul className="cards">
      {posts.map((p) => {
        const cover = postCover(p, 'card')
        return (
          <li key={p.id} className="card card--post">
            {cover && (
              <figure className="card__figure">
                <Image src={cover.src} unoptimized={cover.remote} alt={cover.alt} width={cover.width} height={cover.height} sizes="(max-width: 760px) 100vw, (max-width: 1100px) 50vw, 33vw" />
              </figure>
            )}
            <div className="card__body">
              {p.publishedAt && <time className="card__date" dateTime={p.publishedAt}>{d.postDate(p.publishedAt)}</time>}
              <h3 className="card__title">
                <Link href={localePath(`/blog/${p.slug}`, locale)}>{p.title}</Link>
              </h3>
              {p.excerpt && <p className="card__excerpt">{p.excerpt}</p>}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
