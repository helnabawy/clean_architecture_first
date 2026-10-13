import { draftMode } from 'next/headers'
import { NextResponse, type NextRequest } from 'next/server'

/**
 * Entry point for the CMS live-preview iframe: verifies the shared secret,
 * turns on draft mode and pins the tenant being edited, then opens the page.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const secret = process.env.PREVIEW_SECRET
  const tenant = searchParams.get('tenant') ?? ''
  const path = searchParams.get('path') ?? '/'
  if (!secret || searchParams.get('secret') !== secret || !/^\d+$/.test(tenant) || !path.startsWith('/') || path.startsWith('//')) {
    return new NextResponse('Invalid preview link', { status: 401 })
  }
  ;(await draftMode()).enable()
  const res = NextResponse.redirect(new URL(path, req.nextUrl.origin))
  // Same attributes as the draft cookie so it also works inside the admin iframe.
  res.cookies.set('preview-tenant', tenant, {
    httpOnly: true,
    path: '/',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    secure: process.env.NODE_ENV === 'production',
  })
  return res
}
