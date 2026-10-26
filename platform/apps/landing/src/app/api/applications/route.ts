import { NextResponse, type NextRequest } from 'next/server'

import { CMS_URL, findOne } from '@/lib/cms'
import { resolveTenant } from '@/lib/site'
import type { Job } from '@/lib/types'

const MAX_BYTES = 5 * 1024 * 1024

// Best-effort flood guard per instance; real abuse protection belongs at the edge (Turnstile/WAF).
const recent = new Map<string, number[]>()
function tooMany(ip: string) {
  const now = Date.now()
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 10 * 60_000)
  hits.push(now)
  recent.set(ip, hits)
  return hits.length > 3
}

const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

/** What the file starts with, so a renamed executable never reaches the CMS. */
function kind(bytes: Uint8Array): { ext: 'pdf' | 'doc' | 'docx'; mime: string } | null {
  const starts = (sig: number[]) => sig.every((b, i) => bytes[i] === b)
  if (starts([0x25, 0x50, 0x44, 0x46, 0x2d])) return { ext: 'pdf', mime: 'application/pdf' }
  if (starts([0xd0, 0xcf, 0x11, 0xe0])) return { ext: 'doc', mime: 'application/msword' }
  if (starts([0x50, 0x4b, 0x03, 0x04])) {
    return { ext: 'docx', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }
  }
  return null
}

/**
 * CV applications. Browsers post multipart here; only this server holds the
 * CMS service key, and the file is checked by content, not by its name.
 */
export async function POST(req: NextRequest) {
  const form = await req.formData().catch(() => null)
  if (!form) return NextResponse.json({ error: 'invalid' }, { status: 400 })

  // Honeypot: real visitors never see this field.
  if (clean(form.get('company'), 200)) return NextResponse.json({ ok: true })

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local'
  if (tooMany(ip)) return NextResponse.json({ error: 'rate' }, { status: 429 })

  const name = clean(form.get('name'), 120)
  const email = clean(form.get('email'), 160)
  const phone = clean(form.get('phone'), 40)
  const linkedin = clean(form.get('linkedin'), 300)
  const message = clean(form.get('message'), 2000)
  const consent = form.get('consent') === 'on' || form.get('consent') === 'true'
  if (!name || !consent || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\+?[\d\s()-]{7,20}$/.test(phone)) {
    return NextResponse.json({ error: 'validation' }, { status: 422 })
  }
  if (linkedin && !/^https?:\/\/\S+$/i.test(linkedin)) return NextResponse.json({ error: 'validation' }, { status: 422 })

  const file = form.get('cv')
  if (!(file instanceof File) || file.size === 0) return NextResponse.json({ error: 'validation' }, { status: 422 })
  if (file.size > MAX_BYTES) return NextResponse.json({ error: 'size' }, { status: 422 })
  const bytes = new Uint8Array(await file.arrayBuffer())
  const found = kind(bytes)
  if (!found) return NextResponse.json({ error: 'file' }, { status: 422 })

  const host = (req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? '').split(':')[0]!.toLowerCase()
  const tenant = await resolveTenant(host)
  if (!tenant || !process.env.CMS_API_KEY) return NextResponse.json({ error: 'unavailable' }, { status: 503 })

  const jobSlug = clean(form.get('job'), 120)
  let jobId: number | undefined
  if (jobSlug) {
    const job = await findOne<Job>(
      'jobs',
      { where: { and: [{ tenant: { equals: tenant.id } }, { slug: { equals: jobSlug } }, { open: { equals: true } }] }, depth: 0 },
      { locale: 'en', tags: [] },
    )
    if (!job) return NextResponse.json({ error: 'closed' }, { status: 422 })
    jobId = job.id
  }

  // A stored name the applicant did not choose: no path tricks, no collisions, nothing but the extension kept.
  const filename = `cv-${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 8)}.${found.ext}`
  const body = new FormData()
  body.set(
    '_payload',
    JSON.stringify({
      tenant: tenant.id,
      name,
      email,
      phone,
      job: jobId,
      linkedin: linkedin || undefined,
      message: message || undefined,
      consent: true,
      context: { pageUrl: clean(form.get('pageUrl'), 500), locale: clean(form.get('locale'), 5) },
    }),
  )
  body.set('file', new Blob([bytes], { type: found.mime }), filename)

  const res = await fetch(`${CMS_URL}/api/applications`, {
    method: 'POST',
    headers: { Authorization: `users API-Key ${process.env.CMS_API_KEY}` },
    body,
  })
  if (!res.ok) {
    // Status and the CMS's own message only: the applicant's details are never logged.
    console.error('applications: the CMS refused a CV', res.status, (await res.text().catch(() => '')).slice(0, 500))
    return NextResponse.json({ error: 'cms' }, { status: 502 })
  }
  return NextResponse.json({ ok: true })
}
