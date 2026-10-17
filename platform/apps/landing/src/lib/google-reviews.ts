/**
 * Live reviews from a Google Maps listing, through the Places API (New).
 *
 * Google returns at most five reviews per place, in its own "most relevant"
 * order, plus the listing's real rating and review count. Responses are cached
 * for a day: the reviews field is billed per request, and a listing's reviews
 * do not move faster than that.
 *
 * Needs GOOGLE_PLACES_API_KEY with the Places API (New) enabled. Without it, or
 * when Google errors, this returns null and the caller falls back to the CMS.
 */
import type { Locale } from './types'

const ENDPOINT = 'https://places.googleapis.com/v1/places/'
const FIELDS = 'displayName,rating,userRatingCount,googleMapsUri,reviews'
const DAY = 60 * 60 * 24

/** Google's own page for leaving a review on a listing. */
export const writeReviewURL = (placeId: string) => `https://search.google.com/local/writereview?placeid=${encodeURIComponent(placeId.trim())}`

type PlaceReview = {
  name: string
  rating?: number
  text?: { text: string; languageCode?: string }
  originalText?: { text: string; languageCode?: string }
  publishTime?: string
  relativePublishTimeDescription?: string
  googleMapsUri?: string
  authorAttribution?: { displayName?: string; uri?: string; photoUri?: string }
}

type Place = {
  displayName?: { text: string }
  rating?: number
  userRatingCount?: number
  googleMapsUri?: string
  reviews?: PlaceReview[]
}

export type GoogleReview = {
  id: string
  author: string
  authorUrl: string | null
  photo: string | null
  rating: number
  body: string
  date: string | null
  /** Google's own "a year ago", already in the requested language. */
  when: string | null
  url: string | null
}

export type GooglePlace = {
  name: string | null
  rating: number | null
  count: number | null
  url: string | null
  reviews: GoogleReview[]
}

export async function getGoogleReviews(placeId: string, locale: Locale): Promise<GooglePlace | null> {
  const key = process.env.GOOGLE_PLACES_API_KEY
  if (!key || !placeId.trim()) return null

  try {
    const res = await fetch(`${ENDPOINT}${encodeURIComponent(placeId.trim())}?languageCode=${locale}`, {
      headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': FIELDS },
      cache: 'force-cache',
      next: { revalidate: DAY, tags: [`google:${placeId.trim()}`] },
    })
    if (!res.ok) {
      console.error(`Google Places ${res.status} for ${placeId}: ${await res.text()}`)
      return null
    }
    const place = (await res.json()) as Place
    return {
      name: place.displayName?.text ?? null,
      rating: place.rating ?? null,
      count: place.userRatingCount ?? null,
      url: place.googleMapsUri ?? null,
      reviews: (place.reviews ?? [])
        .map((r) => ({
          id: r.name,
          author: r.authorAttribution?.displayName ?? 'Google user',
          authorUrl: r.authorAttribution?.uri ?? null,
          photo: r.authorAttribution?.photoUri ?? null,
          rating: r.rating ?? 0,
          // Prefer the reviewer's own words; Google's translation only when there is no original.
          body: (r.originalText?.text ?? r.text?.text ?? '').trim(),
          date: r.publishTime ?? null,
          when: r.relativePublishTimeDescription ?? null,
          url: r.googleMapsUri ?? null,
        }))
        .filter((r) => r.body),
    }
  } catch (err) {
    console.error(`Google Places failed for ${placeId}`, err)
    return null
  }
}
