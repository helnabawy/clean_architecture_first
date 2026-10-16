import type { Locale } from '@/lib/types'

/** Public path in a locale: English unprefixed, Arabic under /ar. */
export function localePath(path: string, locale: Locale) {
  if (/^(https?:|mailto:|tel:)/.test(path)) return path
  if (locale === 'en') return path
  return path === '/' ? '/ar' : path.startsWith('/#') ? `/ar${path.slice(1)}` : `/ar${path}`
}

type CMSLink = {
  label?: string | null
  type?: string | null
  url?: string | null
  reference?: { relationTo: string; value: number | { slug?: string | null } } | null
}

const ROUTE: Record<string, (slug: string) => string> = {
  pages: (s) => (s === 'home' ? '/' : `/${s}`),
  projects: (s) => `/projects/${s}`,
  areas: (s) => `/areas/${s}`,
  developers: (s) => `/developers/${s}`,
  posts: (s) => `/blog/${s}`,
}

/** Resolves a CMS link group to an href, or null when it can't be followed. */
export function hrefFor(link: CMSLink | null | undefined, locale: Locale, whatsapp?: string | null): string | null {
  if (!link) return null
  switch (link.type) {
    case 'custom':
      return link.url ? localePath(link.url, locale) : null
    case 'whatsapp':
      return whatsapp ? `https://wa.me/${whatsapp.replace(/\D/g, '')}` : null
    case 'phone':
      return link.url ? `tel:${link.url.replace(/\s/g, '')}` : null
    case 'internal': {
      const ref = link.reference
      const slug = ref && typeof ref.value === 'object' ? ref.value.slug : null
      const route = ref ? ROUTE[ref.relationTo] : undefined
      return slug && route ? localePath(route(slug), locale) : null
    }
    default:
      return null
  }
}

/** The agency's privacy policy, as the first entry of its legal navigation. */
export function privacyHref(site: {
  locale: Locale
  navigation?: { legal?: ({ link?: CMSLink | null } | null)[] | null } | null
}): string | null {
  const first = site.navigation?.legal?.[0]
  return first?.link ? (hrefFor(first.link, site.locale) ?? null) : null
}
