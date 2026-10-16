import { mediaURL } from '@/lib/cms'
import { rel } from '@/lib/format'
import type { Site } from '@/lib/site'
import type { Media } from '@/lib/types'

type Img = { src: string; width: number; height: number }

const img = (m: Media | null | undefined, w: number, h: number): Img | null =>
  m?.url ? { src: mediaURL(m.url)!, width: m.width ?? w, height: m.height ?? h } : null

/**
 * The tenant's logo, with its on-dark variant swapped in by the theme rules in
 * site.css (`.on-light` / `.on-dark`), so the right one shows on first paint.
 * `fallback` stands in when the tenant has no logo uploaded.
 */
export function BrandLogo({
  site,
  size,
  fallback,
}: {
  site: Site
  size: { width: number; height: number }
  fallback?: { light: Img; dark?: Img }
}) {
  const name = site.brand?.siteName ?? site.tenant.name
  const uploaded = img(rel<Media>(site.brand?.logo), size.width, size.height)
  const light = uploaded ?? fallback?.light
  if (!light) return <>{name}</>
  const dark = uploaded
    ? img(rel<Media>(site.brand?.logoOnDark), size.width, size.height)
    : (fallback?.dark ?? null)

  return (
    <>
      <img {...light} alt={name} className={dark ? 'on-light' : undefined} />
      {dark && <img {...dark} alt={name} className="on-dark" />}
    </>
  )
}
