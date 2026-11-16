'use client'

import Image from 'next/image'
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'

import { ArrowIcon, BuildingIcon, GridIcon, KeyIcon, PinIcon, PhoneIcon, SparklesIcon, WhatsAppIcon } from './icons'

type Labels = {
  open: string
  close: string
  minimize: string
  restart: string
  title: string
  intro: string
  welcome: string
  topicsIntro: string
  topics: string[]
  topicReplies: string[]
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
const TOPIC_ICONS = [BuildingIcon, PinIcon, KeyIcon, GridIcon, PhoneIcon]
const TOPIC_TYPING_MS = 700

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

/* A line that is only a link, optionally bulleted and followed by a short note:
   "- [Mamsha Gardens](https://…): Saadiyat, handover 2027". */
const LINK_LINE = /^\s*(?:[-*•]|\d+[.)])?\s*\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)\s*(?:[:–—-]\s*(.+))?$/
const INLINE_LINK = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)|(https?:\/\/[^\s)]+)/g

function inlineLinks(text: string) {
  const parts: ReactNode[] = []
  let cursor = 0
  for (const match of text.matchAll(INLINE_LINK)) {
    if (match.index > cursor) parts.push(text.slice(cursor, match.index))
    const href = match[2] ?? match[3]!
    parts.push(
      <a key={match.index} className="chat__link" href={href} target="_blank" rel="noopener noreferrer">
        {match[1] ?? href}
      </a>,
    )
    cursor = match.index + match[0].length
  }
  if (cursor < text.length) parts.push(text.slice(cursor))
  return parts
}

/** Prose keeps inline links; runs of link-only lines become a list of project rows. */
function messageContent(content: string) {
  const blocks: ReactNode[] = []
  let prose: string[] = []
  let links: { label: string; href: string; note?: string }[] = []
  const flush = () => {
    const text = prose.join('\n').trim()
    if (text) blocks.push(<span key={blocks.length} className="chat__prose">{inlineLinks(text)}</span>)
    prose = []
    if (links.length)
      blocks.push(
        <ul key={blocks.length} className="chat__results">
          {links.map((l) => (
            <li key={l.href}>
              <a className="chat__result" href={l.href} target="_blank" rel="noopener noreferrer">
                <BuildingIcon />
                <span className="chat__result-text">
                  <span className="chat__result-name">{l.label}</span>
                  {l.note && <span className="chat__result-note">{l.note}</span>}
                </span>
                <ArrowIcon />
              </a>
            </li>
          ))}
        </ul>,
      )
    links = []
  }
  for (const line of content.split('\n')) {
    const match = line.match(LINK_LINE)
    if (match) {
      if (prose.join('').trim()) flush()
      prose = []
      links.push({ label: match[1]!, href: match[2]!, note: match[3]?.trim() })
    } else {
      if (links.length && line.trim()) flush()
      prose.push(line)
    }
  }
  flush()
  return blocks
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
  /* The topic the visitor picked, carried into their next message as context. */
  const [topic, setTopic] = useState<number | null>(null)
  const typing = useRef<ReturnType<typeof setTimeout> | null>(null)
  const log = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const configuredLauncherLabel = launcherLabel?.trim()
  const buttonLabel =
    configuredLauncherLabel && configuredLauncherLabel.toLowerCase() !== 'chat' ? configuredLauncherLabel : labels.open
  const buttonLabelLines =
    buttonLabel.toLowerCase() === 'ask our ai agent'
      ? ['Ask our', 'AI Agent']
      : (() => {
          const words = buttonLabel.split(/\s+/)
          const breakAt = Math.ceil(words.length / 2)
          return [words.slice(0, breakAt).join(' '), words.slice(breakAt).join(' ')]
        })()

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

  useEffect(() => () => clearTimeout(typing.current ?? undefined), [])

  const project = () => window.location.pathname.match(/\/projects\/([^/]+)/)?.[1]

  async function send(e?: FormEvent, prompt?: string) {
    e?.preventDefault()
    const text = prompt ?? input.current?.value.trim() ?? ''
    if (!text || busy) return
    if (input.current) input.current.value = ''
    setError('')
    setBusy(true)
    const asked: Turn[] = [...turns, { role: 'user', content: text }]
    setTurns([...asked, { role: 'assistant', content: '' }])
    /* The topic prompt is answered in the browser, so the server has no record of
       it; prefix the topic so the assistant knows what the reply refers to. */
    const message = topic !== null ? `${labels.topics[topic]}: ${text}` : text
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ token, message, locale, pageUrl: window.location.href, project: project() }),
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
      setTopic(null)
    } catch (err) {
      setTurns(turns)
      if (input.current) input.current.value = text
      setError(String((err as Error).message) === '429' ? labels.limit : labels.error)
    } finally {
      setBusy(false)
    }
  }

  /** Answer a topic button with a short invitation instead of a search, then hand the visitor the input. */
  function pickTopic(index: number, label: string) {
    const reply = labels.topicReplies[index]
    if (!reply) return void send(undefined, label)
    setError('')
    setBusy(true)
    setTopic(index)
    const asked: Turn[] = [...turns, { role: 'user', content: label }]
    setTurns([...asked, { role: 'assistant', content: '' }])
    typing.current = setTimeout(() => {
      const final: Turn[] = [...asked, { role: 'assistant', content: reply }]
      setTurns(final)
      save(token, final)
      setBusy(false)
      input.current?.focus()
    }, TOPIC_TYPING_MS)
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

  function restartChat() {
    clearTimeout(typing.current ?? undefined)
    setBusy(false)
    setTopic(null)
    setToken(null)
    setTurns([])
    setError('')
    setLeadError('')
    setView('chat')
    if (input.current) input.current.value = ''
    try {
      sessionStorage.removeItem(STORE)
    } catch {}
  }

  return (
    <>
      <button
        type="button"
        className="btn btn--action float-wa chat-launcher"
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        aria-label={open ? labels.close : buttonLabel}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="chat-launcher__label">
          <SparklesIcon />
          <span className="chat-launcher__label-lines">
            <span>{buttonLabelLines[0]}</span>
            {buttonLabelLines[1] && <span>{buttonLabelLines[1]}</span>}
          </span>
        </span>
        <span className="chat-launcher__portrait">
          <Image className="chat-launcher__avatar" src="/ai-agent.avif" width={64} height={64} alt="" />
          <span className="chat-launcher__online" aria-hidden="true" />
        </span>
      </button>

      {open && (
        <section className="chat" id={`${id}-panel`} role="dialog" aria-label={buttonLabel}>
          <header className="chat__hero">
            <div className="chat__hero-copy">
              {/* The configured name (e.g. "Ask Nore") heads the panel as well as the button. */}
              <h2 className="chat__title">{buttonLabel}</h2>
              <p>{labels.intro}</p>
            </div>
            <Image className="chat__hero-image" src="/ai-agent.avif" width={180} height={140} alt="" />
            <div className="chat__window-actions">
              {(turns.length > 0 || view !== 'chat') && (
                <button type="button" className="chat__restart" onClick={restartChat} disabled={busy}>
                  {labels.restart}
                </button>
              )}
              <button type="button" className="chat__window-action" onClick={() => setOpen(false)} aria-label={labels.minimize}>
                <span aria-hidden>−</span>
              </button>
              <button type="button" className="chat__window-action" onClick={() => setOpen(false)} aria-label={labels.close}>
                <span aria-hidden>×</span>
              </button>
            </div>
          </header>

          <div className="chat__log" ref={log} aria-live="polite">
            {view === 'chat' && (
              <>
                <p className="chat__welcome">{greeting || labels.welcome}</p>
                {turns.length === 0 && (
                  <>
                    <p className="chat__topics-intro">{labels.topicsIntro}</p>
                    <div className="chat__topics">
                      {labels.topics.map((topic, index) => {
                        const Icon = TOPIC_ICONS[index] ?? BuildingIcon
                        return (
                          <button
                            key={topic}
                            type="button"
                            className="chat__topic"
                            disabled={busy}
                            onClick={() => {
                              if (index === labels.topics.length - 1 && captureLead) setView('lead')
                              else pickTopic(index, topic)
                            }}
                          >
                            <Icon />
                            <span>{topic}</span>
                            <ArrowIcon />
                          </button>
                        )
                      })}
                    </div>
                  </>
                )}
              </>
            )}
            {turns.map((m, i) => (
              <div key={i} className={`chat__msg chat__msg--${m.role}`}>
                {m.content ? messageContent(m.content) : <span className="chat__thinking">{labels.thinking}</span>}
              </div>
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
