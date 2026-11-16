'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useTransition, type ComponentProps } from 'react'

/** Long enough to wait out a burst of keystrokes, short enough to feel instant. */
const DEBOUNCE_MS = 300

/**
 * The projects index's search form, applied as the visitor types. It stays a
 * plain GET form underneath, so it still works before JavaScript loads; once
 * hydrated, typing re-runs the search after a short pause, a filter change
 * re-runs it at once, and the URL keeps every result shareable. Each search
 * replaces the history entry, so Back leaves the page instead of stepping
 * through every keystroke, and starts over on the first page.
 */
export function InstantSearchForm({ query = '', children, ...props }: ComponentProps<'form'> & { query?: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const form = useRef<HTMLFormElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  /** The last search this form sent, so a result arriving for it does not overwrite what the visitor has typed since. */
  const sent = useRef(query)
  const [pending, startTransition] = useTransition()

  const apply = () => {
    clearTimeout(timer.current)
    if (!form.current) return
    const params = new URLSearchParams()
    for (const [name, value] of new FormData(form.current)) {
      const text = typeof value === 'string' ? value.trim() : ''
      if (text) params.set(name, text)
    }
    const next = params.toString()
    if (next === new URLSearchParams(window.location.search).toString()) return
    sent.current = params.get('q') ?? ''
    startTransition(() => router.replace(next ? `${pathname}?${next}` : pathname, { scroll: false }))
  }

  // A navigation that did not come from typing here (Clear the search, Back) brings the box in line with the URL.
  useEffect(() => {
    const input = form.current?.elements.namedItem('q')
    if (query !== sent.current && input instanceof HTMLInputElement) {
      input.value = query
      sent.current = query
    }
  }, [query])

  useEffect(() => () => clearTimeout(timer.current), [])

  return (
    <form
      {...props}
      ref={form}
      aria-busy={pending || undefined}
      onInput={(event) => {
        if ((event.target as HTMLInputElement).name !== 'q') return
        clearTimeout(timer.current)
        timer.current = setTimeout(apply, DEBOUNCE_MS)
      }}
      onChange={(event) => {
        if (event.target instanceof HTMLSelectElement) apply()
      }}
      onSubmit={(event) => {
        event.preventDefault()
        apply()
      }}
    >
      {children}
    </form>
  )
}
