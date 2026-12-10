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

type State = { kind: 'idle' } | { kind: 'sending' } | { kind: 'done'; brochure?: string } | { kind: 'error'; message: string }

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
  compact = false,
  reason,
  brochureLabels,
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
  /** Name+phone and email+project read as grouped pill bars, label text moving to a placeholder. */
  compact?: boolean
  /** Ask why the visitor is buying; optional, so it never blocks the form. */
  reason?: { label: string; invest: string; live: string }
  /** Shown after a brochure request, when the server hands back the file. */
  brochureLabels?: { ready: string; download: string }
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
          reason: data.get('reason') || undefined,
        }),
      })
      if (!res.ok) throw new Error(String(res.status))
      const out = (await res.json().catch(() => ({}))) as { brochure?: string }
      // For Google Tag Manager: one event per stored lead, so ad conversions can be counted per project.
      const gtm = window as Window & { dataLayer?: Record<string, unknown>[] }
      ;(gtm.dataLayer ??= []).push({ event: 'lead_submit', lead_intent: intent, lead_project: data.get('project') || project || '', lead_locale: locale })
      setState({ kind: 'done', brochure: out.brochure })
      onDone?.()
    } catch {
      setState({ kind: 'error', message: labels.error })
    }
  }

  if (state.kind === 'done') {
    return (
      <div className="form form__done" role="status">
        <p className="display">{state.brochure && brochureLabels ? brochureLabels.ready : labels.success}</p>
        {state.brochure && brochureLabels && (
          <a className="btn btn--action" href={state.brochure} target="_blank" rel="noopener" download>
            {brochureLabels.download}
          </a>
        )}
        {state.brochure && <p>{labels.success}</p>}
      </div>
    )
  }

  const sending = state.kind === 'sending'
  const labelClass = compact ? 'visually-hidden' : undefined

  const nameField = (
    <div className="field" key="name">
      <label htmlFor={`${id}-name`} className={labelClass}>
        {labels.name}
      </label>
      <input id={`${id}-name`} name="name" autoComplete="name" placeholder={compact ? labels.name : undefined} required />
    </div>
  )
  const phoneField = (
    <div className="field" key="phone">
      <label htmlFor={`${id}-phone`} className={labelClass}>
        {labels.phone}
      </label>
      <input
        id={`${id}-phone`}
        name="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        dir="ltr"
        required
        placeholder={compact ? labels.phone : undefined}
        aria-invalid={phoneInvalid}
        aria-describedby={`${id}-phone-hint`}
      />
      {!compact && (
        <span className="hint" id={`${id}-phone-hint`}>
          {labels.phoneHint}
        </span>
      )}
    </div>
  )
  const emailField = (
    <div className="field" key="email">
      <label htmlFor={`${id}-email`} className={labelClass}>
        {labels.email}
      </label>
      <input
        id={`${id}-email`}
        name="email"
        type="email"
        autoComplete="email"
        dir="ltr"
        placeholder={compact ? labels.email : undefined}
      />
    </div>
  )
  const projectField =
    projects && projects.length > 0 ? (
      <div className="field" key="project">
        <label htmlFor={`${id}-project`} className={labelClass}>
          {labels.project}
        </label>
        <select id={`${id}-project`} name="project" defaultValue={project ?? ''}>
          <option value="">{labels.projectAny}</option>
          {projects.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.title}
            </option>
          ))}
        </select>
      </div>
    ) : null

  return (
    <form className="form" onSubmit={submit} noValidate aria-describedby={`${id}-status`}>
      {compact ? (
        <>
          <div className="field-pair">
            {nameField}
            {phoneField}
          </div>
          <div className="hint-row">
            <span className="hint" id={`${id}-phone-hint`}>
              {labels.phoneHint}
            </span>
          </div>
          <div className="field-pair">
            {emailField}
            {projectField}
          </div>
        </>
      ) : (
        <>
          {nameField}
          {phoneField}
          {emailField}
          {projectField}
        </>
      )}
      {reason && (
        <fieldset className="field choice">
          <legend>{reason.label}</legend>
          <div className="choice__row">
            <label>
              <input type="radio" name="reason" value="invest" />
              <span>{reason.invest}</span>
            </label>
            <label>
              <input type="radio" name="reason" value="live" />
              <span>{reason.live}</span>
            </label>
          </div>
        </fieldset>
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
