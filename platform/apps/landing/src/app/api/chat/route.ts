import { createHmac, timingSafeEqual } from 'node:crypto'

import Anthropic from '@anthropic-ai/sdk'
import { NextResponse, type NextRequest } from 'next/server'

import { CMS_URL, findOne } from '@/lib/cms'
import { siteDigest } from '@/lib/digest'
import { findMatchingProjects, projectSearchReply } from '@/lib/project-search'
import { getProjects, getSite, resolveTenant, type Site } from '@/lib/site'
import { isLocale, type Locale, type Project } from '@/lib/types'

/** What the CMS stores for a chat; the landing app only needs these fields. */
type Turn = { role: 'user' | 'assistant'; content: string; at?: string | null }
type Chat = { id: number; tenant: number | { id: number }; messages?: Turn[] | null; lead?: number | { id: number } | null }

const MODEL = 'claude-opus-5-5'
const MAX_TURNS = 40
const PHONE = /^\+?[\d\s()-]{7,20}$/

// Best-effort flood guard per instance; real abuse protection belongs at the edge (Turnstile/WAF).
const recent = new Map<string, number[]>()
function tooMany(ip: string) {
  const now = Date.now()
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 10 * 60_000)
  hits.push(now)
  recent.set(ip, hits)
  return hits.length > 40
}

const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

/* The browser holds a signed chat token, never a bare id, so it cannot read or append to other chats. */
const secret = () => process.env.CHAT_SECRET ?? process.env.CMS_API_KEY ?? ''
const sign = (id: number) => `${id}.${createHmac('sha256', secret()).update(`chat:${id}`).digest('base64url')}`
function verify(token: string): number | null {
  const id = Number(token.split('.')[0])
  if (!Number.isInteger(id) || id <= 0) return null
  const a = Buffer.from(token)
  const b = Buffer.from(sign(id))
  return a.length === b.length && timingSafeEqual(a, b) ? id : null
}

async function cms<T>(method: 'GET' | 'POST' | 'PATCH', path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${CMS_URL}/api/${path}`, {
    method,
    cache: 'no-store',
    headers: { 'content-type': 'application/json', Authorization: `users API-Key ${process.env.CMS_API_KEY}` },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) throw new Error(`CMS ${res.status} for ${method} ${path}`)
  return res.json() as Promise<T>
}

const tenantOf = (chat: Chat) => (typeof chat.tenant === 'object' ? chat.tenant.id : chat.tenant)

async function projectSearchFallback(site: Site, message: string) {
  try {
    const projects = findMatchingProjects(message, await getProjects(site, {}, 1000))
    return projectSearchReply(site, projects, site.locale)
  } catch (err) {
    console.error('chat project fallback failed', err)
    return site.locale === 'ar'
      ? 'المساعد والبحث عن المشاريع غير متاحين حالياً. يرجى المحاولة مرة أخرى لاحقاً أو التواصل معنا عبر واتساب.'
      : 'The assistant and project search. Please try again later or contact us on WhatsApp.'
  }
}

/** The fixed part of the prompt; the digest and tenant rules follow it. */
function systemPrompt(site: Site, digest: string) {
  const ai = site.navigation?.aiChat
  const name = site.brand?.siteName ?? site.tenant.name
  const language = site.locale === 'ar' ? 'Arabic' : 'English'
  return [
    `You are the online assistant of ${name}, a real-estate agency. You answer visitors on the agency's website.`,
    `Reply in ${language} unless the visitor writes in another language. Keep answers short: two to four sentences, plain text, no markdown headings.`,
    'Use only the agency information below. If something is not there (exact availability, unit prices, legal or mortgage advice), say an advisor will confirm it rather than guessing.',
    ai?.captureLead !== false
      ? 'When the visitor wants a viewing, a call or details you cannot give, suggest they tap "Request a call back" below the chat to leave their name and number. Never ask for their number in the chat text.'
      : '',
    ai?.handoffToWhatsApp && site.brand?.whatsapp ? 'Visitors can also continue on WhatsApp with the button below the chat.' : '',
    '',
    '<agency>',
    digest,
    '</agency>',
    ai?.instructions ? `\nThe agency's own instructions for you:\n${ai.instructions}` : '',
  ]
    .filter((l) => l !== '')
    .join('\n')
}

/**
 * The site's optional AI chat. Visitors post here; this server holds the
 * Anthropic and CMS keys, keeps the transcript in the CMS `chats` collection,
 * and files a lead when the visitor leaves their number.
 */
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null
  if (!body) return NextResponse.json({ error: 'invalid' }, { status: 400 })

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local'
  if (tooMany(ip)) return NextResponse.json({ error: 'rate' }, { status: 429 })

  const host = (req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? '').split(':')[0]!.toLowerCase()
  const locale: Locale = isLocale(clean(body.locale, 5)) ? (clean(body.locale, 5) as Locale) : 'en'
  if (!process.env.CMS_API_KEY || !(await resolveTenant(host))) {
    return NextResponse.json({ error: 'unavailable' }, { status: 503 })
  }
  const site = await getSite(host, locale)
  const ai = site.navigation?.aiChat
  if (!ai?.enabled) return NextResponse.json({ error: 'disabled' }, { status: 404 })

  // An existing chat, if the token is genuine and belongs to this site.
  const token = clean(body.token, 200)
  const chatId = token ? verify(token) : null
  let chat = chatId ? await cms<Chat>('GET', `chats/${chatId}?depth=0`).catch(() => null) : null
  if (chat && tenantOf(chat) !== site.tenant.id) chat = null

  async function ensureChat(): Promise<Chat> {
    if (chat) return chat
    const projectSlug = clean(body!.project, 120)
    const project = projectSlug
      ? await findOne<Project>(
          'projects',
          { where: { and: [{ tenant: { equals: site.tenant.id } }, { slug: { equals: projectSlug } }] }, depth: 0 },
          { locale: 'en', tags: [] },
        )
      : null
    const { doc } = await cms<{ doc: Chat }>('POST', 'chats', {
      tenant: site.tenant.id,
      status: 'open',
      messages: [],
      context: { pageUrl: clean(body!.pageUrl, 500), locale, project: project?.id },
    })
    chat = doc
    return doc
  }

  /* ── Lead: the visitor left their details with explicit consent ── */
  if (body.lead && typeof body.lead === 'object') {
    if (ai.captureLead === false) return NextResponse.json({ error: 'disabled' }, { status: 404 })
    const lead = body.lead as Record<string, unknown>
    const name = clean(lead.name, 120)
    const phone = clean(lead.phone, 40)
    if (!name || lead.consent !== true || !PHONE.test(phone)) {
      return NextResponse.json({ error: 'validation' }, { status: 422 })
    }
    try {
      const c = await ensureChat()
      const transcript = (c.messages ?? [])
        .filter((m) => m.role === 'user')
        .map((m) => `- ${m.content}`)
        .join('\n')
      const { doc } = await cms<{ doc: { id: number } }>('POST', 'leads', {
        tenant: site.tenant.id,
        name,
        phone,
        intent: 'ai-chat',
        chat: c.id,
        message: transcript ? `From the AI chat:\n${transcript}`.slice(0, 2000) : undefined,
        consent: true,
        context: { pageUrl: clean(body.pageUrl, 500), locale },
      })
      await cms('PATCH', `chats/${c.id}`, { lead: doc.id, status: 'converted' })
      return NextResponse.json({ ok: true, token: sign(c.id) })
    } catch {
      return NextResponse.json({ error: 'cms' }, { status: 502 })
    }
  }

  /* ── Message: stream the assistant's reply, then save both turns ── */
  const message = clean(body.message, 1000)
  if (!message) return NextResponse.json({ error: 'validation' }, { status: 422 })
  let current: Chat
  try {
    current = await ensureChat()
  } catch (err) {
    console.error('chat initialization failed', err)
    const fallback = await projectSearchFallback(site, message)
    return new Response(fallback, {
      headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
    })
  }
  const history = current.messages ?? []
  if (history.length >= MAX_TURNS) return NextResponse.json({ error: 'limit' }, { status: 429 })

  const asked = new Date().toISOString()

  const encoder = new TextEncoder()
  let cancelled = false
  let abortStream: (() => void) | undefined
  const out = new ReadableStream<Uint8Array>({
    async start(controller) {
      let reply = ''
      try {
        const system = systemPrompt(site, await siteDigest(site))
        const client = new Anthropic()
        const stream = client.beta.messages.stream({
          model: MODEL,
          max_tokens: 4000,
          output_config: { effort: 'low' },
          betas: ['server-side-fallback-2026-07-01'],
          fallbacks: 'default',
          system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
          messages: [
            ...history.map((m) => ({ role: m.role, content: m.content })),
            { role: 'user' as const, content: message },
          ],
        })
        abortStream = () => stream.abort()
        for await (const event of stream) {
          if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
            reply += event.delta.text
            controller.enqueue(encoder.encode(event.delta.text))
          }
        }
        const final = await stream.finalMessage()
        if (final.stop_reason === 'refusal' || !reply.trim()) {
          const fallback = site.locale === 'ar' ? 'عذراً، لا أستطيع المساعدة في ذلك. يمكن لأحد مستشارينا مساعدتك.' : 'Sorry, I can’t help with that here. One of our advisors can.'
          if (!reply.trim()) controller.enqueue(encoder.encode(fallback))
          reply ||= fallback
        }
      } catch (err) {
        console.error('chat stream failed', err)
        if (cancelled) return
        const fallback = await projectSearchFallback(site, message)
        const addition = `${reply ? '\n\n' : ''}${fallback}`
        reply += addition
        controller.enqueue(encoder.encode(addition))
      }
      // The transcript is kept even if saving fails after the visitor already has the reply.
      await cms('PATCH', `chats/${current.id}`, {
        messages: [
          ...history.map(({ role, content, at }) => ({ role, content, at })),
          { role: 'user', content: message, at: asked },
          { role: 'assistant', content: reply, at: new Date().toISOString() },
        ],
      }).catch((err) => console.error('chat save failed', err))
      if (!cancelled) controller.close()
    },
    cancel() {
      cancelled = true
      abortStream?.()
    },
  })

  return new Response(out, {
    headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store', 'x-chat-token': sign(current.id) },
  })
}
