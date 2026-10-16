import Image from 'next/image'
import Link from 'next/link'

import { rel } from '@/lib/format'
import { t } from '@/lib/i18n'
import type { Category, Locale, Post } from '@/lib/types'
import { ArrowIcon } from './icons'
import { localePath } from './links'
import { postCover } from './view'

/** A post's categories, the tags an editor filed it under; WordPress's empty ones are dropped. */
export const postTags = (p: Post) =>
  (p.categories ?? []).map((c) => rel<Category>(c)).filter((c): c is Category => Boolean(c?.slug && c.title))

export const topicHref = (slug: string, locale: Locale) => `${localePath('/blog', locale)}?category=${encodeURIComponent(slug)}`

/** Pill outlines that link to the index filtered by that topic. */
function PostTags({ post, locale, limit = 3, over = false }: { post: Post; locale: Locale; limit?: number; over?: boolean }) {
  const d = t(locale)
  const tags = postTags(post).slice(0, limit)
  if (!tags.length) return null

  return (
    <ul className={`tags${over ? ' tags--over' : ''}`} aria-label={d.postIn}>
      {tags.map((c) => (
        <li key={c.id}>
          <Link className="tag" href={topicHref(c.slug, locale)}>
            {c.title}
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** Blog articles on the project card's frame: cover, tags, date, title and excerpt. */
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
                {/* On the photograph, as the project card carries its status, so every body starts on the same line. */}
                <PostTags post={p} locale={locale} limit={2} over />
              </figure>
            )}
            <div className="card__body">
              {!cover && <PostTags post={p} locale={locale} limit={2} />}
              {p.publishedAt && <time className="card__date" dateTime={p.publishedAt}>{d.postDate(p.publishedAt)}</time>}
              <h3 className="card__title" dir="auto">
                <Link href={localePath(`/blog/${p.slug}`, locale)}>{p.title}</Link>
              </h3>
              {p.excerpt && <p className="card__excerpt" dir="auto">{p.excerpt}</p>}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

/**
 * The newest article, laid on its side: the cover takes three fifths at the
 * reading start and the story the rest, plate against entry like the project
 * feature. The whole frame is one link; the tags sit above it.
 */
export function PostFeature({ post, locale }: { post: Post; locale: Locale }) {
  const d = t(locale)
  const cover = postCover(post, 'wide')
  const href = localePath(`/blog/${post.slug}`, locale)

  return (
    <article className={`lead-post${cover ? '' : ' lead-post--plain'}`}>
      {cover && (
        <figure className="lead-post__figure">
          <Image src={cover.src} unoptimized={cover.remote} alt={cover.alt} width={cover.width} height={cover.height} sizes="(max-width: 960px) 100vw, 60vw" priority />
        </figure>
      )}
      <div className="lead-post__body">
        <PostTags post={post} locale={locale} />
        {post.publishedAt && (
          <time className="card__date" dateTime={post.publishedAt}>
            {d.postDate(post.publishedAt)}
          </time>
        )}
        <h2 className="lead-post__title" dir="auto">
          <Link className="lead-post__link" href={href}>
            {post.title}
          </Link>
        </h2>
        {post.excerpt && <p className="lead-post__excerpt" dir="auto">{post.excerpt}</p>}
        <span className="lead-post__more" aria-hidden="true">
          {d.readMore}
          <ArrowIcon />
        </span>
      </div>
    </article>
  )
}

/** One row of topic pills; the current one holds the filled state. */
export function TopicFilter({ topics, current, locale }: { topics: Category[]; current?: string; locale: Locale }) {
  const d = t(locale)
  if (topics.length < 2) return null

  return (
    <nav className="topics" aria-label={d.topicsLabel}>
      <ul>
        <li>
          <Link className="topic" href={localePath('/blog', locale)} aria-current={current ? undefined : 'page'}>
            {d.allTopics}
          </Link>
        </li>
        {topics.map((c) => (
          <li key={c.id}>
            <Link className="topic" href={topicHref(c.slug, locale)} aria-current={current === c.slug ? 'page' : undefined}>
              {c.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
