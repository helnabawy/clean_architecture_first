import { t } from './i18n'
import type { Locale, Project } from './types'

// Western digits in both scripts: UAE listings, permits and prices use them,
// and the stencil figures are drawn for them.
const nf = (locale: Locale, opts?: Intl.NumberFormatOptions) =>
  new Intl.NumberFormat(locale === 'ar' ? 'ar-AE-u-nu-latn' : 'en-AE', opts)

const CURRENCY_AR: Record<string, string> = { AED: 'درهم', USD: 'دولار', EUR: 'يورو', SAR: 'ريال', EGP: 'جنيه' }

export const number = (n: number, locale: Locale) => nf(locale).format(n)

/** Keeps "4–6" reading low-to-high inside Arabic text (bidi would flip it to "6–4"). */
const range = (a: string, b: string) => `\u2066${a}–${b}\u2069`

/** AED 15.5M / AED 650K: investors read prices in this shorthand. */
export function price(n: number, currency: string, locale: Locale) {
  const compact = nf(locale, { notation: 'compact', maximumFractionDigits: 2 }).format(n)
  return locale === 'ar' ? `${compact} ${CURRENCY_AR[currency] ?? currency}` : `${currency} ${compact}`
}

export function bedrooms(p: Pick<Project, 'bedroomsFrom' | 'bedroomsTo'>, locale: Locale): string | null {
  const d = t(locale)
  const label = (n: number) => (n === 0 ? d.studio : String(n))
  const from = p.bedroomsFrom
  const to = p.bedroomsTo
  if (from == null && to == null) return null
  if (from == null || to == null || from === to) return label((from ?? to)!)
  return range(label(from), label(to))
}

export function size(p: Pick<Project, 'sizeFrom' | 'sizeTo'>, locale: Locale): string | null {
  const d = t(locale)
  if (!p.sizeFrom) return null
  return p.sizeTo
    ? `${range(number(p.sizeFrom, locale), number(p.sizeTo, locale))} ${d.sqft}`
    : `${d.sizeFrom} ${number(p.sizeFrom, locale)} ${d.sqft}`
}

export function priceLabel(p: Pick<Project, 'priceFrom' | 'priceOnRequest' | 'currency'>, locale: Locale): string {
  const d = t(locale)
  if (!p.priceFrom || p.priceOnRequest) return d.onRequest
  return `${d.priceFrom} ${price(p.priceFrom, p.currency ?? 'AED', locale)}`
}

/** Q4 2029 */
export function quarter(date: string | null | undefined, locale: Locale): string | null {
  if (!date) return null
  const d = new Date(date)
  const q = Math.floor(d.getUTCMonth() / 3) + 1
  return locale === 'ar' ? `الربع ${q} ${d.getUTCFullYear()}` : `Q${q} ${d.getUTCFullYear()}`
}

/** 5/60/35, isolated so Arabic text cannot reorder the milestones. */
export const planShorthand = (plan: Project['paymentPlan'], sep = '/') =>
  plan?.length ? `\u2066${plan.map((m) => m.percent).join(sep)}\u2069` : null

export function whatsappHref(number: string | null | undefined, message: string) {
  if (!number) return null
  return `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
}

export const rel = <T extends object>(v: number | T | null | undefined): T | null =>
  v && typeof v === 'object' ? v : null
