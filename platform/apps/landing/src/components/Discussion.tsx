'use client'

import { useEffect, useId, useRef, useState, type FormEvent } from 'react'

import { t, type Dict } from '@/lib/i18n'
import type { Locale } from '@/lib/types'

export type CommentView = {
  id: number
  parent: number | null
  author: string
  website: string | null
  body: string
  fromTeam: boolean
  /** ISO 8601 */
  date: string
  dateLabel: string
}

type Labels = Dict['comments']

type State = { kind: 'idle' } | { kind: 'sending' } | { kind: 'done' } | { kind: 'error'; message: string }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const REMEMBER_KEY = 'comment-author'

/** A website a commenter typed, made safe to link: http(s) only, scheme added when missing. */
function safeUrl(v: string | null) {
  if (!v) return null
  try {
    const url = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`)
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null
  } catch {
    return null
  }
}

/**
 * Approved comments as a one-level thread, and the reply form. Replying to a
 * comment moves the form under it, as the old site did; "Cancel reply" puts
 * it back under the thread.
 */
export function Discussion({
  comments,
  post,
  open,
  locale,
}: {
  comments: CommentView[]
  post: string
  open: boolean
  locale: Locale
}) {
  const labels = t(locale).comments
  const [replyTo, setReplyTo] = useState<CommentView | null>(null)
  const top = comments.filter((c) => !c.parent || !comments.some((p) => p.id === c.parent))
  const repliesTo = (id: number) => comments.filter((c) => c.parent === id)

  const form = open ? (
    <CommentForm key={replyTo?.id ?? 'post'} post={post} locale={locale} labels={labels} replyTo={replyTo} onCancel={() => setReplyTo(null)} />
  ) : null

  const item = (c: CommentView) => (
    <article className="comment" id={`comment-${c.id}`} data-team={c.fromTeam || undefined}>
      <header className="comment__head">
        <span className="comment__author">
          {safeUrl(c.website) ? (
            <a href={safeUrl(c.website)!} target="_blank" rel="nofollow ugc noopener">
              {c.author}
            </a>
          ) : (
            c.author
          )}
        </span>
        {c.fromTeam && <span className="comment__badge">{labels.fromTeam}</span>}
        <time className="comment__date" dateTime={c.date}>
          {c.dateLabel}
        </time>
      </header>
      <p className="comment__body">{c.body}</p>
      {open && (
        <button type="button" className="comment__reply" onClick={() => setReplyTo(c)} aria-expanded={replyTo?.id === c.id}>
          {labels.reply}
        </button>
      )}
    </article>
  )

  return (
    <section
      className="discussion"
      id="comments"
      aria-labelledby={comments.length ? 'comments-title' : undefined}
      aria-label={comments.length ? undefined : labels.replyTitle}
    >
      {comments.length > 0 && (
        <>
          <h2 id="comments-title" className="deck__title display">
            {labels.title(comments.length)}
          </h2>
          <ol className="comments">
            {top.map((c) => (
              <li key={c.id}>
                {item(c)}
                {replyTo?.id === c.id && form}
                {repliesTo(c.id).length > 0 && (
                  <ol className="comments comments--replies">
                    {repliesTo(c.id).map((r) => (
                      <li key={r.id}>
                        {item(r)}
                        {replyTo?.id === r.id && form}
                      </li>
                    ))}
                  </ol>
                )}
              </li>
            ))}
          </ol>
        </>
      )}
      {!replyTo && (open ? form : <p className="hint">{labels.closed}</p>)}
    </section>
  )
}

function CommentForm({
  post,
  locale,
  labels,
  replyTo,
  onCancel,
}: {
  post: string
  locale: string
  labels: Labels
  replyTo: CommentView | null
  onCancel: () => void
}) {
  const id = useId()
  const formRef = useRef<HTMLFormElement>(null)
  const [state, setState] = useState<State>({ kind: 'idle' })
  const [emailInvalid, setEmailInvalid] = useState(false)

  // Restore a returning commenter's details, if they asked us to keep them.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(REMEMBER_KEY) ?? 'null') as Record<string, string> | null
      const form = formRef.current
      if (!saved || !form) return
      for (const k of ['name', 'email', 'website'] as const) {
        const input = form.elements.namedItem(k) as HTMLInputElement | null
        if (input && !input.value && saved[k]) input.value = saved[k]
      }
      ;(form.elements.namedItem('remember') as HTMLInputElement | null)!.checked = true
    } catch {
      // Storage blocked or unreadable: the form simply starts empty.
    }
    if (replyTo) (formRef.current?.elements.namedItem('body') as HTMLTextAreaElement | null)?.focus()
  }, [replyTo])

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const body = String(data.get('body') ?? '').trim()
    const name = String(data.get('name') ?? '').trim()
    const email = String(data.get('email') ?? '').trim()
    const website = String(data.get('website') ?? '').trim()
    if (!body || !name || !email) {
      setState({ kind: 'error', message: labels.required })
      return
    }
    if (!EMAIL.test(email)) {
      setEmailInvalid(true)
      setState({ kind: 'error', message: labels.invalidEmail })
      return
    }
    setEmailInvalid(false)
    try {
      if (data.get('remember') === 'on') localStorage.setItem(REMEMBER_KEY, JSON.stringify({ name, email, website }))
      else localStorage.removeItem(REMEMBER_KEY)
    } catch {
      // Remembering is a convenience; never block the comment on it.
    }
    setState({ kind: 'sending' })
    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ post, parent: replyTo?.id, body, name, email, website, company: data.get('company'), locale }),
      })
      if (!res.ok) throw new Error(String(res.status))
      setState({ kind: 'done' })
    } catch {
      setState({ kind: 'error', message: labels.error })
    }
  }

  if (state.kind === 'done') {
    return (
      <div className="form form__done comment-form" role="status">
        <p>{labels.success}</p>
      </div>
    )
  }

  const sending = state.kind === 'sending'
  return (
    <form ref={formRef} className="form comment-form" onSubmit={submit} noValidate aria-labelledby={`${id}-title`} aria-describedby={`${id}-notes ${id}-status`}>
      <div className="comment-form__head">
        <h3 id={`${id}-title`} className="comment-form__title">
          {replyTo ? labels.replyingTo(replyTo.author) : labels.replyTitle}
        </h3>
        {replyTo && (
          <button type="button" className="comment__reply" onClick={onCancel}>
            {labels.cancel}
          </button>
        )}
      </div>
      <p id={`${id}-notes`} className="hint">
        {labels.notes}
      </p>
      <div className="field">
        <label htmlFor={`${id}-body`}>{labels.body} *</label>
        <textarea id={`${id}-body`} name="body" rows={6} maxLength={3000} required />
      </div>
      <div className="comment-form__row">
        <div className="field">
          <label htmlFor={`${id}-name`}>{labels.name} *</label>
          <input id={`${id}-name`} name="name" autoComplete="name" maxLength={120} required />
        </div>
        <div className="field">
          <label htmlFor={`${id}-email`}>{labels.email} *</label>
          <input id={`${id}-email`} name="email" type="email" autoComplete="email" dir="ltr" required aria-invalid={emailInvalid} />
        </div>
        <div className="field">
          <label htmlFor={`${id}-website`}>{labels.website}</label>
          <input id={`${id}-website`} name="website" type="url" inputMode="url" autoComplete="url" dir="ltr" maxLength={300} />
        </div>
      </div>
      <div className="honeypot" aria-hidden>
        <label htmlFor={`${id}-company`}>Company</label>
        <input id={`${id}-company`} name="company" tabIndex={-1} autoComplete="off" />
      </div>
      <label className="consent">
        <input type="checkbox" name="remember" />
        <span>{labels.remember}</span>
      </label>
      <div>
        <button className="btn btn--action" type="submit" disabled={sending}>
          {sending ? labels.sending : labels.submit}
        </button>
      </div>
      <p id={`${id}-status`} className="form__status" data-tone="error" role="alert">
        {state.kind === 'error' ? state.message : ''}
      </p>
    </form>
  )
}
