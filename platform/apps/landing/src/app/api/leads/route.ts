import { NextResponse, type NextRequest } from 'next/server'

import { brochureHref, CMS_URL, findOne, tags } from '@/lib/cms'
import { resolveTenant } from '@/lib/site'
import type { Project } from '@/lib/types'

const INTENTS = new Set(['consultation', 'callback', 'viewing', 'brochure', 'listing-enquiry'])

// Best-effort flood guard per instance; real abuse protection belongs at the edge (Turnstile/WAF).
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
 * Lead capture. Browsers post here; only this server holds the CMS service key,
 * so visitors can never write to the CMS directly.
 */
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null
  if (!body) return NextResponse.json({ error: 'invalid' }, { status: 400 })

  // Honeypot: real visitors never see this field.
  if (clean(body.company, 200)) return NextResponse.json({ ok: true })

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local'
  if (tooMany(ip)) return NextResponse.json({ error: 'rate' }, { status: 429 })

  const name = clean(body.name, 120)
  const phone = clean(body.phone, 40)
  const email = clean(body.email, 160)
  const consent = body.consent === true
  if (!name || !consent || !/^\+?[\d\s()-]{7,20}$/.test(phone)) {
    return NextResponse.json({ error: 'validation' }, { status: 422 })
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'validation' }, { status: 422 })
  }

  const host = (req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? '').split(':')[0]!.toLowerCase()
  const tenant = await resolveTenant(host)
  if (!tenant || !process.env.CMS_API_KEY) return NextResponse.json({ error: 'unavailable' }, { status: 503 })

  const projectSlug = clean(body.project, 120)
  // The brochure link is per language, so read the project in the visitor's.
  const locale = body.locale === 'ar' ? 'ar' : 'en'
  const project = projectSlug
    ? await findOne<Project>(
        'projects',
        { where: { and: [{ tenant: { equals: tenant.id } }, { slug: { equals: projectSlug } }] }, depth: 1 },
        // Tagged like the project page: an untagged read is cached for good, and a brochure added later would never be sent.
        { locale, tags: [tags.doc(tenant.id, 'projects', projectSlug), tags.collection(tenant.id, 'projects'), tags.tenant(tenant.id)] },
      )
    : null

  const intent = clean(body.intent, 40)
  const res = await fetch(`${CMS_URL}/api/leads`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', Authorization: `users API-Key ${process.env.CMS_API_KEY}` },
    body: JSON.stringify({
      tenant: tenant.id,
      name,
      phone,
      email: email || undefined,
      message: clean(body.message, 2000) || undefined,
      intent: INTENTS.has(intent) ? intent : 'consultation',
      project: project?.id,
      consent: true,
      context: {
        pageUrl: clean(body.pageUrl, 500),
        locale: clean(body.locale, 5),
        utm: typeof body.utm === 'object' && body.utm ? body.utm : undefined,
        reason: body.reason === 'invest' || body.reason === 'live' ? body.reason : undefined,
      },
    }),
  })
  if (!res.ok) return NextResponse.json({ error: 'cms' }, { status: 502 })
  // The brochure is the reward for a brochure request, so it is only handed out once the lead is stored.
  const brochure = intent === 'brochure' ? brochureHref(project) : null
  return NextResponse.json({ ok: true, ...(brochure ? { brochure } : {}) })
}
