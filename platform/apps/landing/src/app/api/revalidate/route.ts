import { revalidateTag } from 'next/cache'
import { NextResponse, type NextRequest } from 'next/server'

/** Called by the CMS after publish/unpublish with the tags it changed. */
export async function POST(req: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const body = (await req.json().catch(() => null)) as { tags?: unknown } | null
  const list = Array.isArray(body?.tags) ? body.tags.filter((t): t is string => typeof t === 'string' && /^t:\d+(:[\w-]+){0,2}$/.test(t)) : []
  if (!list.length) return NextResponse.json({ error: 'No valid tags' }, { status: 400 })
  // Editors expect a publish to show on the next load, so no stale window.
  for (const tag of list) revalidateTag(tag, { expire: 0 })
  return NextResponse.json({ revalidated: list })
}
