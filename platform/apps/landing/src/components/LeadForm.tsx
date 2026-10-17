'use client'

import { useId, useState, type FormEvent } from 'react'

type Labels = {
  name: string
  phone: string
  phoneHint: string
  email: string
  message: string
  consent: string
  submit: string
  sending: string
  success: string
  error: string
  required: string
  invalidPhone: string
  project?: string
  projectAny?: string
}

type State = { kind: 'idle' } | { kind: 'sending' } | { kind: 'done' } | { kind: 'error'; message: string }

const PHONE = /^\+?[\d\s()-]{7,20}$/

/** Name, mobile, consent: the shortest path to an advisor conversation. */
export function LeadForm({
  labels,
  intent,
  project,
  locale,
  withMessage = true,
  privacyHref,
  privacyLabel,
  projects,
  onDone,
}: {
  labels: Labels
  intent: string
  project?: string
  locale: string
  withMessage?: boolean
  /** The consent line names a policy, so it has to be reachable from here. */
  privacyHref?: string | null
  privacyLabel?: string
  /** Offer a project picker; the chosen slug overrides `project`. */
  projects?: { slug: string; title: string }[]
  onDone?: () => void
}) {
  const id = useId()
  const [state, setState] = useState<State>({ kind: 'idle' })
  const [phoneInvalid, setPhoneInvalid] = useState(false)

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    const phone = String(data.get('phone') ?? '').trim()
    const name = String(data.get('name') ?? '').trim()
    const consent = data.get('consent') === 'on'
    if (!name || !phone || !consent) {
      setState({ kind: 'error', message: labels.required })
      return
    }
    if (!PHONE.test(phone)) {
      setPhoneInvalid(true)
      setState({ kind: 'error', message: labels.invalidPhone })
      return
    }
    setPhoneInvalid(false)
    setState({ kind: 'sending' })
    const params = new URLSearchParams(window.location.search)
    const utm = Object.fromEntries([...params].filter(([k]) => k.startsWith('utm_')))
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          email: data.get('email'),
          message: data.get('message'),
          company: data.get('company'),
          consent,
          intent,
          project: data.get('project') || project,
          locale,
          pageUrl: window.location.href,
          utm: Object.keys(utm).length ? utm : undefined,
        }),
      })
      if (!res.ok) throw new Error(String(res.status))
      setState({ kind: 'done' })
      onDone?.()
    } catch {
      setState({ kind: 'error', message: labels.error })
    }
  }

  if (state.kind === 'done') {
    return (
      <div className="form form__done" role="status">
        <p className="display">{labels.success}</p>
      </div>
    )
  }

  const sending = state.kind === 'sending'
  return (
    <form className="form" onSubmit={submit} noValidate aria-describedby={`${id}-status`}>
      <div className="field">
        <label htmlFor={`${id}-name`}>{labels.name}</label>
        <input id={`${id}-name`} name="name" autoComplete="name" required />
      </div>
      <div className="field">
        <label htmlFor={`${id}-phone`}>{labels.phone}</label>
        <input
          id={`${id}-phone`}
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          dir="ltr"
          required
          aria-invalid={phoneInvalid}
          aria-describedby={`${id}-phone-hint`}
        />
        <span className="hint" id={`${id}-phone-hint`}>
          {labels.phoneHint}
        </span>
      </div>
      <div className="field">
        <label htmlFor={`${id}-email`}>{labels.email}</label>
        <input id={`${id}-email`} name="email" type="email" autoComplete="email" dir="ltr" />
      </div>
      {projects && projects.length > 0 && (
        <div className="field">
          <label htmlFor={`${id}-project`}>{labels.project}</label>
          <select id={`${id}-project`} name="project" defaultValue={project ?? ''}>
            <option value="">{labels.projectAny}</option>
            {projects.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.title}
              </option>
            ))}
          </select>
        </div>
      )}
      {withMessage && (
        <div className="field">
          <label htmlFor={`${id}-message`}>{labels.message}</label>
          <textarea id={`${id}-message`} name="message" rows={3} />
        </div>
      )}
      <div className="honeypot" aria-hidden>
        <label htmlFor={`${id}-company`}>Company</label>
        <input id={`${id}-company`} name="company" tabIndex={-1} autoComplete="off" />
      </div>
      <label className="consent">
        <input type="checkbox" name="consent" required />
        <span>
          {labels.consent}
          {privacyHref && (
            <>
              {' '}
              <a href={privacyHref}>{privacyLabel}</a>
            </>
          )}
        </span>
      </label>
      <button className="btn btn--action" type="submit" disabled={sending}>
        {sending ? labels.sending : labels.submit}
      </button>
      <p id={`${id}-status`} className="form__status" data-tone="error" role="alert">
        {state.kind === 'error' ? state.message : ''}
      </p>
    </form>
  )
}
