import Image from 'next/image'

import { t } from '@/lib/i18n'
import type { GooglePlace } from '@/lib/google-reviews'
import type { Locale, Testimonial } from '@/lib/types'
import { ArrowIcon, GoogleIcon, StarIcon } from './icons'
import { ReviewSlider } from './ReviewSlider'
import { picture } from './view'

/** Roughly the characters that fit in the card's six-line clamp. */
const CLAMPS_AT = 170

const SOURCES: Record<string, string> = {
  google: 'Google',
  propertyfinder: 'Property Finder',
  bayut: 'Bayut',
  manual: '',
}

/** One review card, whichever source it came from. */
export type ReviewCard = {
  id: string
  author: string
  /** The reviewer's own profile, which Google requires to be linked from their name. */
  authorUrl?: string | null
  photo?: { src: string; remote?: boolean } | null
  rating: number
  body: string
  date?: string | null
  /** A relative date the source already wrote, e.g. Google's "a year ago". */
  when?: string | null
  sourceUrl?: string | null
  /** Where the review was posted, for the mark in the card's corner. */
  source?: string | null
}

export function fromTestimonial(r: Testimonial): ReviewCard {
  const avatar = picture(r.photo, 'thumb')
  return { id: String(r.id), author: r.author, photo: avatar && { src: avatar.src }, rating: r.rating, body: r.body, date: r.date, sourceUrl: r.sourceUrl, source: r.source }
}

export function fromGoogle(place: GooglePlace): ReviewCard[] {
  return place.reviews.map((r) => ({
    id: r.id,
    author: r.author,
    authorUrl: r.authorUrl,
    photo: r.photo ? { src: r.photo, remote: true } : null,
    rating: r.rating,
    body: r.body,
    date: r.date,
    when: r.when,
    sourceUrl: r.url,
    source: 'google',
  }))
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
 * The aggregate on the reading-start side, the individual reviews beside it in
 * a slider. The reviews are either Google's own, live, or ones the agency has
 * approved in the CMS; the aggregate is Google's figure or one the agency
 * enters, never one computed from the handful of quotes on this page.
 */
export function Reviews({
  items,
  locale,
  aggregate,
  title,
  profileUrl,
  writeUrl,
}: {
  items: ReviewCard[]
  locale: Locale
  aggregate?: { score?: number | null; count?: number | null; source?: string | null } | null
  title?: string | null
  profileUrl?: string | null
  /** Where a visitor leaves a review of their own; Google's write-review page for a live listing. */
  writeUrl?: string | null
}) {
  const d = t(locale)
  if (!items.length && !aggregate?.score) return null

  const sourceName = aggregate?.source ? (SOURCES[aggregate.source] ?? aggregate.source) : ''
  const google = aggregate?.source === 'google'

  return (
    <div className="reviews">
      {aggregate?.score ? (
        <div className="reviews__summary">
          {title && <p className="reviews__listing">{title}</p>}
          <p className="reviews__score">
            <span className="reviews__figure">{aggregate.score.toFixed(1)}</span>
            <span className="reviews__of">{d.reviews.outOfFive}</span>
          </p>
          <Stars score={aggregate.score} label={d.reviews.outOf(aggregate.score.toFixed(1))} />
          {(aggregate.count || sourceName) && (
            <p className="reviews__count">
              {aggregate.count ? d.reviews.ratedBy(aggregate.count) : null}
              {sourceName && (
                <span className="reviews__via">
                  {d.reviews.on(sourceName)}
                  {google && <GoogleIcon />}
                </span>
              )}
            </p>
          )}
          {(writeUrl || profileUrl) && (
            <div className="reviews__actions">
              {writeUrl && (
                <a className="btn btn--line btn--small reviews__write" href={writeUrl} target="_blank" rel="noopener">
                  {google && <GoogleIcon />}
                  {d.reviews.write(sourceName || 'Google')}
                </a>
              )}
              {profileUrl && sourceName && (
                <a className="reviews__all" href={profileUrl} target="_blank" rel="noopener">
                  {d.reviews.readAll(sourceName)}
                  <ArrowIcon />
                </a>
              )}
            </div>
          )}
        </div>
      ) : null}

      {items.length > 0 && (
        <ReviewSlider label={d.reviews.label} dotLabel={d.reviews.page} prevLabel={d.reviews.prev} nextLabel={d.reviews.next}>
          {items.map((r) => {
            const source = r.source ? (SOURCES[r.source] ?? '') : ''
            return (
              <li key={r.id} className="reviews__card">
                <div className="reviews__who">
                  {r.photo ? (
                    <Image src={r.photo.src} unoptimized={r.photo.remote} alt="" width={44} height={44} referrerPolicy="no-referrer" />
                  ) : (
                    <span className="reviews__initial" aria-hidden="true">
                      {r.author.trim().charAt(0).toUpperCase()}
                    </span>
                  )}
                  <div className="reviews__byline">
                    <p className="reviews__name">
                      {r.authorUrl ? (
                        <a href={r.authorUrl} target="_blank" rel="noopener">
                          {r.author}
                        </a>
                      ) : (
                        r.author
                      )}
                    </p>
                    {r.date && (
                      <time className="reviews__when" dateTime={r.date}>
                        {r.when ??
                          new Date(r.date).toLocaleDateString(locale === 'ar' ? 'ar-AE' : 'en-GB', {
                            month: 'long',
                            year: 'numeric',
                          })}
                      </time>
                    )}
                  </div>
                  {r.source === 'google' && <GoogleIcon className="reviews__source" />}
                </div>
                <Stars score={r.rating} label={d.reviews.outOf(String(r.rating))} />
                <blockquote className="reviews__text">{r.body}</blockquote>
                {/* The text clamps past six lines, so anything that long needs a
                    way through to the rest of it, on the review's own page. */}
                {r.sourceUrl && r.body.length > CLAMPS_AT && (
                  <a className="reviews__more" href={r.sourceUrl} target="_blank" rel="noopener" aria-label={d.reviews.readFull(r.author)}>
                    {source ? d.reviews.readOn(source) : d.reviews.readFull(r.author)}
                    <ArrowIcon />
                  </a>
                )}
              </li>
            )
          })}
        </ReviewSlider>
      )}
    </div>
  )
}
