'use client'

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'

import { ChatIcon, PhoneIcon, WhatsAppIcon } from './icons'

type Labels = {
  open: string
  close: string
  title: string
  placeholder: string
  send: string
  thinking: string
  error: string
  limit: string
  callback: string
  callbackIntro: string
  done: string
  whatsapp: string
  name: string
  phone: string
  phoneHint: string
  consent: string
  submit: string
  sending: string
  required: string
  invalidPhone: string
  privacy: string
}

type Turn = { role: 'user' | 'assistant'; content: string }

const PHONE = /^\+?[\d\s()-]{7,20}$/
const STORE = 'ai-chat'

/** Read and write the visitor's chat in this tab, so it survives page changes. */
function load(): { token: string | null; turns: Turn[] } {
  try {
    const raw = sessionStorage.getItem(STORE)
    if (raw) return JSON.parse(raw)
  } catch {}
  return { token: null, turns: [] }
}
function save(token: string | null, turns: Turn[]) {
  try {
    sessionStorage.setItem(STORE, JSON.stringify({ token, turns }))
  } catch {}
}

function messageContent(content: string) {
  const linkPattern = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)|(https?:\/\/[^\s]+)/g
  const parts: ReactNode[] = []
  let cursor = 0
  let match: RegExpExecArray | null

  while ((match = linkPattern.exec(content)) !== null) {
    if (match.index > cursor) parts.push(content.slice(cursor, match.index))
    const href = match[2] ?? match[3]
    const label = match[1] ?? href
    parts.push(
      <a key={match.index} className="chat__link" href={href} target="_blank" rel="noopener noreferrer">
        {label}
      </a>,
    )
    cursor = linkPattern.lastIndex
  }

  if (cursor < content.length) parts.push(content.slice(cursor))
  return parts
}

/**
 * The optional AI chat: a floating launcher that opens a small panel. Replies
 * stream from /api/chat; "Request a call back" files a lead with consent.
 */
export function ChatWidget({
  labels,
  locale,
  greeting,
  launcherLabel,
  whatsappHref,
  captureLead,
  privacyHref,
}: {
  labels: Labels
  locale: string
  greeting?: string | null
  launcherLabel?: string | null
  whatsappHref?: string | null
  captureLead: boolean
  privacyHref?: string | null
}) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [token, setToken] = useState<string | null>(null)
  const [turns, setTurns] = useState<Turn[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [view, setView] = useState<'chat' | 'lead' | 'done'>('chat')
  const [leadError, setLeadError] = useState('')
  const log = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const saved = load()
    setToken(saved.token)
    setTurns(saved.turns)
  }, [])

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight })
  }, [turns, view, open])

  useEffect(() => {
    if (!open) return
    input.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const project = () => window.location.pathname.match(/\/projects\/([^/]+)/)?.[1]

  async function send(e?: FormEvent) {
    e?.preventDefault()
    const text = input.current?.value.trim() ?? ''
    if (!text || busy) return
    input.current!.value = ''
    setError('')
    setBusy(true)
    const asked: Turn[] = [...turns, { role: 'user', content: text }]
    setTurns([...asked, { role: 'assistant', content: '' }])
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ token, message: text, locale, pageUrl: window.location.href, project: project() }),
      })
      if (!res.ok || !res.body) throw new Error(String(res.status))
      const next = res.headers.get('x-chat-token') ?? token
      setToken(next)
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let reply = ''
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        reply += decoder.decode(value, { stream: true })
        setTurns([...asked, { role: 'assistant', content: reply }])
      }
      const final: Turn[] = [...asked, { role: 'assistant', content: reply }]
      setTurns(final)
      save(next, final)
    } catch (err) {
      setTurns(turns)
      if (input.current) input.current.value = text
      setError(String((err as Error).message) === '429' ? labels.limit : labels.error)
    } finally {
      setBusy(false)
    }
  }

  async function fileLead(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const name = String(data.get('name') ?? '').trim()
    const phone = String(data.get('phone') ?? '').trim()
    const consent = data.get('consent') === 'on'
    if (!name || !phone || !consent) return setLeadError(labels.required)
    if (!PHONE.test(phone)) return setLeadError(labels.invalidPhone)
    setLeadError('')
    setBusy(true)
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ token, lead: { name, phone, consent }, locale, pageUrl: window.location.href, project: project() }),
      })
      const json = (await res.json()) as { token?: string }
      if (!res.ok) throw new Error(String(res.status))
      if (json.token) setToken(json.token)
      save(json.token ?? token, turns)
      setView('done')
    } catch {
      setLeadError(labels.error)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button
        type="button"
        className="btn btn--action float-wa chat-launcher"
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        aria-label={open ? labels.close : launcherLabel || labels.open}
        onClick={() => setOpen((o) => !o)}
      >
        <ChatIcon />
        <span className="float-wa__text">{launcherLabel || labels.open}</span>
      </button>

      {open && (
        <section className="chat" id={`${id}-panel`} role="dialog" aria-label={labels.title}>
          <header className="chat__head">
            <p className="chat__title">{labels.title}</p>
            <button type="button" className="chat__close" onClick={() => setOpen(false)} aria-label={labels.close}>
              ×
            </button>
          </header>

          <div className="chat__log" ref={log} aria-live="polite">
            {greeting && <p className="chat__msg chat__msg--assistant">{greeting}</p>}
            {turns.map((m, i) => (
              <p key={i} className={`chat__msg chat__msg--${m.role}`}>
                {m.content ? messageContent(m.content) : <span className="chat__thinking">{labels.thinking}</span>}
              </p>
            ))}
            {view === 'lead' && (
              <form className="form chat__lead" onSubmit={fileLead} noValidate>
                <p>{labels.callbackIntro}</p>
                <div className="field">
                  <label htmlFor={`${id}-name`}>{labels.name}</label>
                  <input id={`${id}-name`} name="name" autoComplete="name" required />
                </div>
                <div className="field">
                  <label htmlFor={`${id}-phone`}>{labels.phone}</label>
                  <input id={`${id}-phone`} name="phone" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" required />
                  <span className="hint">{labels.phoneHint}</span>
                </div>
                <label className="consent">
                  <input type="checkbox" name="consent" required />
                  <span>
                    {labels.consent}
                    {privacyHref && (
                      <>
                        {' '}
                        <a href={privacyHref}>{labels.privacy}</a>
                      </>
                    )}
                  </span>
                </label>
                <button className="btn btn--action btn--small" type="submit" disabled={busy}>
                  {busy ? labels.sending : labels.submit}
                </button>
                <p className="form__status" data-tone="error" role="alert">
                  {leadError}
                </p>
              </form>
            )}
            {view === 'done' && (
              <p className="chat__msg chat__msg--assistant" role="status">
                {labels.done}
              </p>
            )}
          </div>

          {(captureLead || whatsappHref) && (
            <div className="chat__actions">
              {captureLead && view === 'chat' && (
                <button type="button" className="btn btn--line btn--small" onClick={() => setView('lead')}>
                  <PhoneIcon />
                  {labels.callback}
                </button>
              )}
              {whatsappHref && (
                <a className="btn btn--wa btn--small" href={whatsappHref} target="_blank" rel="noopener">
                  <WhatsAppIcon />
                  {labels.whatsapp}
                </a>
              )}
            </div>
          )}

          <form className="chat__compose" onSubmit={send}>
            <label className="visually-hidden" htmlFor={`${id}-input`}>
              {labels.placeholder}
            </label>
            <textarea
              id={`${id}-input`}
              ref={input}
              rows={1}
              maxLength={1000}
              placeholder={labels.placeholder}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) send(e)
              }}
            />
            <button type="submit" className="btn btn--action btn--small" disabled={busy}>
              {labels.send}
            </button>
          </form>
          <p className="form__status chat__error" data-tone="error" role="alert">
            {error}
          </p>
        </section>
      )}
    </>
  )
}
