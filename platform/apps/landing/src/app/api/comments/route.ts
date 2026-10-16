import { NextResponse, type NextRequest } from 'next/server'

import { CMS_URL, findOne, tags } from '@/lib/cms'
import { resolveTenant } from '@/lib/site'
import type { Comment, Post } from '@/lib/types'

// Best-effort flood guard per instance, as for leads; edge protection is the real defence.
const recent = new Map<string, number[]>()
function tooMany(ip: string) {
  const now = Date.now()
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 10 * 60_000)
  hits.push(now)
  recent.set(ip, hits)
  return hits.length > 5
}

const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

/**
 * Blog comments. Browsers post here and this server files them with the CMS
 * service key; the CMS forces every visitor comment to `pending`, so nothing
 * reaches the page until an editor approves it.
 */
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null
  if (!body) return NextResponse.json({ error: 'invalid' }, { status: 400 })

  // Honeypot: real visitors never see this field.
  if (clean(body.company, 200)) return NextResponse.json({ ok: true })

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local'
  if (tooMany(ip)) return NextResponse.json({ error: 'rate' }, { status: 429 })

  const text = clean(body.body, 3000)
  const name = clean(body.name, 120)
  const email = clean(body.email, 160)
  const website = clean(body.website, 300)
  if (!text || !name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'validation' }, { status: 422 })
  }
  if (website && !/^(https?:\/\/)?[^\s/$.?#][^\s]*\.[^\s]+$/i.test(website)) {
    return NextResponse.json({ error: 'validation' }, { status: 422 })
  }

  const host = (req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? '').split(':')[0]!.toLowerCase()
  const tenant = await resolveTenant(host)
  if (!tenant || !process.env.CMS_API_KEY) return NextResponse.json({ error: 'unavailable' }, { status: 503 })

  // Public reads, cached under the tags the CMS revalidates: published posts only, approved comments only.
  const slug = clean(body.post, 200)
  const read = (collection: string, ...extra: string[]) => ({
    locale: 'en' as const,
    tags: [tags.collection(tenant.id, collection), tags.tenant(tenant.id), ...extra],
  })

  // The post must be this tenant's, published, and open for comments.
  const post = await findOne<Post>(
    'posts',
    {
      where: { and: [{ tenant: { equals: tenant.id } }, { slug: { equals: slug } }] },
      depth: 0,
      select: { allowComments: true },
    },
    read('posts', tags.doc(tenant.id, 'posts', slug)),
  )
  if (!post || post.allowComments === false) return NextResponse.json({ error: 'closed' }, { status: 404 })

  // A reply must answer an approved comment on the same post.
  const parentId = Number(body.parent)
  let parent: number | undefined
  if (Number.isInteger(parentId) && parentId > 0) {
    const found = await findOne<Comment>(
      'comments',
      { where: { and: [{ id: { equals: parentId } }, { post: { equals: post.id } }, { status: { equals: 'approved' } }] }, depth: 0 },
      read('comments'),
    )
    if (!found) return NextResponse.json({ error: 'validation' }, { status: 422 })
    parent = found.id
  }

  const res = await fetch(`${CMS_URL}/api/comments`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', Authorization: `users API-Key ${process.env.CMS_API_KEY}` },
    body: JSON.stringify({
      tenant: tenant.id,
      post: post.id,
      parent,
      body: text,
      authorName: name,
      email,
      website: website || undefined,
      locale: clean(body.locale, 5),
    }),
  })
  if (!res.ok) return NextResponse.json({ error: 'cms' }, { status: 502 })
  return NextResponse.json({ ok: true })
}
