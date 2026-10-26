'use client'

import { useId, useRef, useState, type DragEvent, type FormEvent } from 'react'

type Labels = {
  name: string
  email: string
  phone: string
  phoneHint: string
  role: string
  general: string
  linkedin: string
  message: string
  cv: string
  cvHint: string
  choose: string
  replace: string
  remove: string
  consent: string
  submit: string
  sending: string
  success: string
  error: string
  required: string
  invalidPhone: string
  invalidEmail: string
  fileType: string
  fileSize: string
  closed: string
}

type State = { kind: 'idle' } | { kind: 'sending' } | { kind: 'done' } | { kind: 'error'; message: string }

const PHONE = /^\+?[\d\s()-]{7,20}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MAX = 5 * 1024 * 1024
const ACCEPT = '.pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document'
const okType = (f: File) => /\.(pdf|docx?)$/i.test(f.name)

/** Name, contact, CV, consent. The CV goes to the server route as multipart and lands in the private Applications collection. */
export function ApplicationForm({
  labels,
  locale,
  jobs,
  job,
  privacyHref,
  privacyLabel,
  successMessage,
  submitLabel,
}: {
  labels: Labels
  locale: string
  jobs: { slug: string; title: string }[]
  /** Slug preselected when the form sits on a role's own page */
  job?: string
  privacyHref?: string | null
  privacyLabel?: string
  successMessage?: string | null
  submitLabel?: string | null
}) {
  const id = useId()
  const fileRef = useRef<HTMLInputElement>(null)
  const [state, setState] = useState<State>({ kind: 'idle' })
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const [over, setOver] = useState(false)
  const [invalid, setInvalid] = useState<Record<string, boolean>>({})

  function take(f: File | null | undefined) {
    if (!f) return
    if (!okType(f)) return reject(labels.fileType)
    if (f.size > MAX) return reject(labels.fileSize)
    setFile(f)
    setFileError(null)
    if (fileRef.current) {
      const dt = new DataTransfer()
      dt.items.add(f)
      fileRef.current.files = dt.files
    }
  }
  function reject(message: string) {
    setFile(null)
    setFileError(message)
    if (fileRef.current) fileRef.current.value = ''
  }
  function clear() {
    setFile(null)
    setFileError(null)
    if (fileRef.current) fileRef.current.value = ''
  }
  function drop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault()
    setOver(false)
    take(e.dataTransfer.files[0])
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    const str = (k: string) => String(data.get(k) ?? '').trim()
    const bad = {
      name: !str('name'),
      email: !str('email'),
      phone: !str('phone'),
      cv: !file,
      consent: data.get('consent') !== 'on',
    }
    if (Object.values(bad).some(Boolean)) {
      setInvalid(bad)
      setState({ kind: 'error', message: labels.required })
      return
    }
    if (!EMAIL.test(str('email'))) {
      setInvalid({ email: true })
      setState({ kind: 'error', message: labels.invalidEmail })
      return
    }
    if (!PHONE.test(str('phone'))) {
      setInvalid({ phone: true })
      setState({ kind: 'error', message: labels.invalidPhone })
      return
    }
    setInvalid({})
    setState({ kind: 'sending' })
    data.delete('cv-file')
    data.set('cv', file!)
    data.set('locale', locale)
    data.set('pageUrl', window.location.href)
    try {
      const res = await fetch('/api/applications', { method: 'POST', body: data })
      if (res.status === 422) {
        const body = (await res.json().catch(() => ({}))) as { error?: string }
        const message =
          body.error === 'closed' ? labels.closed : body.error === 'file' ? labels.fileType : body.error === 'size' ? labels.fileSize : labels.required
        setState({ kind: 'error', message })
        return
      }
      if (!res.ok) throw new Error(String(res.status))
      setState({ kind: 'done' })
    } catch {
      setState({ kind: 'error', message: labels.error })
    }
  }

  if (state.kind === 'done') {
    return (
      <div className="form form__done" role="status">
        <p className="display">{successMessage || labels.success}</p>
      </div>
    )
  }

  const sending = state.kind === 'sending'

  return (
    <form className="form form--apply" onSubmit={submit} noValidate aria-describedby={`${id}-status`}>
      <div className="field">
        <label htmlFor={`${id}-name`}>{labels.name}</label>
        <input id={`${id}-name`} name="name" autoComplete="name" required aria-invalid={Boolean(invalid.name)} />
      </div>
      <div className="field-pair">
        <div className="field">
          <label htmlFor={`${id}-email`}>{labels.email}</label>
          <input id={`${id}-email`} name="email" type="email" autoComplete="email" dir="ltr" required aria-invalid={Boolean(invalid.email)} />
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
            aria-invalid={Boolean(invalid.phone)}
            aria-describedby={`${id}-phone-hint`}
          />
          <span className="hint" id={`${id}-phone-hint`}>
            {labels.phoneHint}
          </span>
        </div>
      </div>
      <div className="field">
        <label htmlFor={`${id}-job`}>{labels.role}</label>
        <select id={`${id}-job`} name="job" defaultValue={job ?? ''}>
          <option value="">{labels.general}</option>
          {jobs.map((j) => (
            <option key={j.slug} value={j.slug}>
              {j.title}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor={`${id}-linkedin`}>{labels.linkedin}</label>
        <input id={`${id}-linkedin`} name="linkedin" type="url" inputMode="url" dir="ltr" autoComplete="url" />
      </div>
      <div className="field">
        <label htmlFor={`${id}-message`}>{labels.message}</label>
        <textarea id={`${id}-message`} name="message" rows={3} />
      </div>

      <div className="field">
        <span className="field__label" id={`${id}-cv-label`}>
          {labels.cv}
        </span>
        <label
          className="drop"
          data-over={over || undefined}
          data-filled={file ? '' : undefined}
          data-invalid={invalid.cv || fileError ? '' : undefined}
          onDragOver={(e) => {
            e.preventDefault()
            setOver(true)
          }}
          onDragLeave={() => setOver(false)}
          onDrop={drop}
        >
          <input
            ref={fileRef}
            className="drop__input"
            type="file"
            name="cv-file"
            accept={ACCEPT}
            aria-labelledby={`${id}-cv-label`}
            aria-describedby={`${id}-cv-hint`}
            onChange={(e) => take(e.currentTarget.files?.[0])}
          />
          <span className="drop__text">
            {file ? (
              <>
                <strong className="drop__name">{file.name}</strong>
                <span className="hint">{(file.size / 1024 / 1024).toFixed(file.size < 1024 * 1024 ? 2 : 1)} MB</span>
              </>
            ) : (
              <>
                <strong>{labels.choose}</strong>
                <span className="hint" id={`${id}-cv-hint`}>
                  {labels.cvHint}
                </span>
              </>
            )}
          </span>
          <span className="btn btn--line btn--small drop__go" aria-hidden>
            {file ? labels.replace : labels.choose}
          </span>
        </label>
        {file && (
          <button type="button" className="drop__remove" onClick={clear}>
            {labels.remove}
          </button>
        )}
        {fileError && (
          <span className="form__status" data-tone="error" role="alert">
            {fileError}
          </span>
        )}
      </div>

      <div className="honeypot" aria-hidden>
        <label htmlFor={`${id}-company`}>Company</label>
        <input id={`${id}-company`} name="company" tabIndex={-1} autoComplete="off" />
      </div>
      <label className="consent">
        <input type="checkbox" name="consent" required aria-invalid={Boolean(invalid.consent)} />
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
        {sending ? labels.sending : submitLabel || labels.submit}
      </button>
      <p id={`${id}-status`} className="form__status" data-tone="error" role="alert">
        {state.kind === 'error' ? state.message : ''}
      </p>
    </form>
  )
}
