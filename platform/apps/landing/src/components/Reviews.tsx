import Image from 'next/image'

import { t } from '@/lib/i18n'
import type { Locale, Testimonial } from '@/lib/types'
import { StarIcon } from './icons'
import { picture } from './view'

/** Roughly the characters that fit in the card's seven-line clamp. */
const CLAMPS_AT = 190

const SOURCES: Record<string, string> = {
  google: 'Google',
  propertyfinder: 'Property Finder',
  bayut: 'Bayut',
  manual: '',
}

/** Five shapes, filled to the score. Drawn, never a glyph or an emoji. */
export function Stars({ score, label }: { score: number; label: string }) {
  const filled = Math.round(score)
  return (
    <span className="stars" role="img" aria-label={label}>
      {[1, 2, 3, 4, 5].map((i) => (
        <StarIcon key={i} on={i <= filled} />
      ))}
    </span>
  )
}

/**
 * The reference's review wall: the aggregate on the reading-start side, the
 * individual reviews beside it. Only reviews the agency has approved are shown,
 * and the aggregate is a figure the agency enters, never one computed from the
 * handful of quotes on this page.
 */
export function Reviews({
  items,
  locale,
  aggregate,
  title,
  profileUrl,
}: {
  items: Testimonial[]
  locale: Locale
  aggregate?: { score?: number | null; count?: number | null; source?: string | null } | null
  title?: string | null
  profileUrl?: string | null
}) {
  const d = t(locale)
  if (!items.length && !aggregate?.score) return null

  const sourceName = aggregate?.source ? (SOURCES[aggregate.source] ?? aggregate.source) : ''

  return (
    <div className="reviews">
      {aggregate?.score ? (
        <div className="reviews__summary">
          {title && <p className="reviews__name">{title}</p>}
          <p className="reviews__score">
            {aggregate.score.toFixed(1)}
            <Stars score={aggregate.score} label={d.reviews.outOf(aggregate.score.toFixed(1))} />
          </p>
          {aggregate.count ? <p className="reviews__when">{d.reviews.ratedBy(aggregate.count)}</p> : null}
          {sourceName &&
            (profileUrl ? (
              <a className="reviews__all" href={profileUrl} target="_blank" rel="noopener">
                {d.reviews.readAll(sourceName)}
              </a>
            ) : (
              <p className="reviews__when">{d.reviews.on(sourceName)}</p>
            ))}
        </div>
      ) : null}

      <ul className="reviews__list">
        {items.map((r) => {
          const avatar = picture(r.photo, 'thumb')
          return (
            <li key={r.id} className="reviews__card">
              <div className="reviews__who">
                {avatar ? (
                  <Image src={avatar.src} alt="" width={40} height={40} />
                ) : (
                  <span className="reviews__initial" aria-hidden="true">
                    {r.author.trim().charAt(0).toUpperCase()}
                  </span>
                )}
                <div>
                  <p className="reviews__name">{r.author}</p>
                  {r.date && (
                    <time className="reviews__when" dateTime={r.date}>
                      {new Date(r.date).toLocaleDateString(locale === 'ar' ? 'ar-AE' : 'en-GB', {
                        month: 'long',
                        year: 'numeric',
                      })}
                    </time>
                  )}
                </div>
              </div>
              <Stars score={r.rating} label={d.reviews.outOf(String(r.rating))} />
              <blockquote className="reviews__text">{r.body}</blockquote>
              {/* The card clamps past roughly seven lines, so anything that long
                  needs a way through to the rest of it. */}
              {r.sourceUrl && r.body.length > CLAMPS_AT && (
                <a className="reviews__more" href={r.sourceUrl} target="_blank" rel="noopener">
                  {d.reviews.readFull(r.author)}
                </a>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
