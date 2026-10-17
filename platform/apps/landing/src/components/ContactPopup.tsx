'use client'

import { useEffect, useId, useRef, type ComponentProps, type ReactNode } from 'react'

import { CloseIcon, WhatsAppIcon } from './icons'
import { LeadForm } from './LeadForm'

/* Dismissed in this tab, or a request already filed on this device. */
const SEEN = 'contact-popup:seen'
const SENT = 'contact-popup:sent'

function has(store: () => Storage, key: string) {
  try {
    return store().getItem(key) !== null
  } catch {
    return false
  }
}
function mark(store: () => Storage, key: string) {
  try {
    store().setItem(key, '1')
  } catch {}
}

/**
 * The call-request card that opens once the page has settled. It shows once
 * per visit, never again after a request is sent, and closes on Escape, the
 * close button or a click outside the card. A native modal <dialog> keeps
 * focus inside and the page behind it inert.
 */
export function ContactPopup({
  mark: logo,
  title,
  intro,
  closeLabel,
  form,
  whatsappHref,
  whatsappLabel,
  orLabel,
  delay = 1200,
}: {
  mark: ReactNode
  title: string
  intro: string
  closeLabel: string
  form: Omit<ComponentProps<typeof LeadForm>, 'onDone'>
  whatsappHref?: string | null
  whatsappLabel: string
  orLabel: string
  delay?: number
}) {
  const id = useId()
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (has(() => sessionStorage, SEEN) || has(() => localStorage, SENT)) return
    const timer = window.setTimeout(() => {
      const el = dialog.current
      /* Someone already in another modal is not interrupted. */
      if (!el || el.open || document.querySelector('dialog[open]')) return
      el.showModal()
      mark(() => sessionStorage, SEEN)
    }, delay)
    return () => window.clearTimeout(timer)
  }, [delay])

  const close = () => dialog.current?.close()

  return (
    <dialog
      ref={dialog}
      className="popup"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-intro`}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="popup__card">
        <button type="button" className="popup__close" onClick={close} aria-label={closeLabel}>
          <CloseIcon />
        </button>
        <p className="popup__mark">{logo}</p>
        <h2 className="popup__title" id={`${id}-title`}>
          {title}
        </h2>
        <p className="popup__intro" id={`${id}-intro`}>
          {intro}
        </p>
        <LeadForm {...form} compact onDone={() => mark(() => localStorage, SENT)} />
        {whatsappHref && (
          <div className="popup__direct">
            <span>{orLabel}</span>
            <a className="btn btn--wa btn--small" href={whatsappHref} target="_blank" rel="noopener">
              <WhatsAppIcon />
              {whatsappLabel}
            </a>
          </div>
        )}
      </div>
    </dialog>
  )
}
