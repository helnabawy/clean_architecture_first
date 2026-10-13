import { NextResponse, type NextRequest } from 'next/server'

/** Files every site serves at its root, rendered per tenant. */
const SITE_FILES = new Set(['/robots.txt', '/sitemap.xml', '/llms.txt'])

/**
 * Maps a public URL onto the internal route tree:
 *   lamaison-re.com/ar/projects/mayan  →  /lamaison-re.com/ar/projects/mayan
 * English has no prefix; Arabic lives under /ar. While an editor previews a
 * draft, the tenant comes from the preview cookie instead of the host.
 */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  const host = (req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? req.nextUrl.host).split(':')[0]!.toLowerCase()
  const previewTenant = req.cookies.has('__prerender_bypass') ? req.cookies.get('preview-tenant')?.value : undefined
  const site = previewTenant && /^\d+$/.test(previewTenant) ? `id-${previewTenant}` : encodeURIComponent(host)

  const url = req.nextUrl.clone()
  if (SITE_FILES.has(pathname)) {
    url.pathname = `/${site}${pathname}`
    return NextResponse.rewrite(url)
  }

  const arabic = pathname === '/ar' || pathname.startsWith('/ar/')
  const rest = arabic ? pathname.slice(3) : pathname
  url.pathname = `/${site}/${arabic ? 'ar' : 'en'}${rest === '/' ? '' : rest}`
  return NextResponse.rewrite(url)
}

export const config = {
  matcher: ['/((?!api/|_next/|favicon\\.ico|.*\\.[a-z0-9]+$).*)', '/robots.txt', '/sitemap.xml', '/llms.txt'],
}
