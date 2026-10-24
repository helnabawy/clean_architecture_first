import Link from 'next/link'

import { t } from '@/lib/i18n'
import type { Locale } from '@/lib/types'
import { ArrowIcon } from './icons'
import { localePath } from './links'

/** Page 1 drops `?page=`, so the index keeps one canonical URL; any other query (a search, a view) rides along. */
function hrefOf(path: string, page: number, locale: Locale, query: Record<string, string> = {}) {
  const qs = new URLSearchParams(query)
  if (page > 1) qs.set('page', String(page))
  else qs.delete('page')
  const s = qs.toString()
  return localePath(s ? `${path}?${s}` : path, locale)
}

/** Every page when there are few; otherwise the ends and the current page's neighbours, gaps as null. */
function pagesFor(current: number, total: number): (number | null)[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const near = [1, current - 1, current, current + 1, total].filter((n) => n >= 1 && n <= total)
  const pages = [...new Set(near)].sort((a, b) => a - b)
  return pages.flatMap((n, i) => (i > 0 && n - pages[i - 1]! > 1 ? [null, n] : [n]))
}

/** Numbered links between pages of an index; renders nothing for a single page. */
export function Pager({
  path,
  page,
  totalPages,
  locale,
  query,
}: {
  path: string
  page: number
  totalPages: number
  locale: Locale
  /** The rest of the current query, kept on every page link */
  query?: Record<string, string>
}) {
  if (totalPages <= 1) return null
  const d = t(locale).pager

  return (
    <nav className="pager" aria-label={d.label}>
      {page > 1 ? (
        <Link className="pager__step pager__step--prev" href={hrefOf(path, page - 1, locale, query)} rel="prev" aria-label={d.previous}>
          <ArrowIcon />
        </Link>
      ) : (
        <span className="pager__step pager__step--prev" aria-hidden>
          <ArrowIcon />
        </span>
      )}
      <ol>
        {pagesFor(page, totalPages).map((n, i) =>
          n === null ? (
            <li key={`gap-${i}`} className="pager__gap" aria-hidden>
              …
            </li>
          ) : (
            <li key={n}>
              <Link className="pager__page" href={hrefOf(path, n, locale, query)} aria-label={d.page(n)} aria-current={n === page ? 'page' : undefined}>
                {n}
              </Link>
            </li>
          ),
        )}
      </ol>
      {page < totalPages ? (
        <Link className="pager__step" href={hrefOf(path, page + 1, locale, query)} rel="next" aria-label={d.next}>
          <ArrowIcon />
        </Link>
      ) : (
        <span className="pager__step" aria-hidden>
          <ArrowIcon />
        </span>
      )}
    </nav>
  )
}
