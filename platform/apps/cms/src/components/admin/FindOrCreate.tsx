'use client'

import { SearchIcon } from '@payloadcms/ui'
import { useRouter } from 'next/navigation'
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from 'react'

import type { Hue } from './studio'

export type Searchable = {
  slug: string
  /** Singular, in the admin's language */
  label: string
  titleField: string
  hue: Hue
  /** Has a `tenant` field, so results narrow to the selected agency */
  scoped: boolean
  drafts: boolean
}

export type CreateAction = { label: string; href: string; hue: Hue; keywords: string[] }

type Result = { key: string; title: string; meta: string; href: string; hue: Hue; create?: boolean }

type Props = {
  searchable: Searchable[]
  actions: CreateAction[]
  adminRoute: string
  apiRoute: string
  tenant: string | null
  copy: {
    label: string
    placeholder: string
    placeholderShort: string
    button: string
    searching: string
    empty: string
    error: string
    create: string
    hint: string
    newWords: string[]
  }
}

const PER_COLLECTION = 4
const NARROW = '(max-width: 480px)'
const onMedia = (cb: () => void) => {
  const mq = matchMedia(NARROW)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}
const noop = () => () => {}

/**
 * The dashboard's lead: one field that finds any document across the
 * collections this user can read, or, when the query starts with "new",
 * offers the create actions instead. A standard combobox: arrows move,
 * Enter opens, Esc clears, Cmd/Ctrl+K focuses it from anywhere on the page.
 */
export function FindOrCreate({ searchable, actions, adminRoute, apiRoute, tenant, copy }: Props) {
  const router = useRouter()
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Result[]>([])
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(false)

  // Both are read in the browser; the server renders the wide, Cmd form.
  const narrow = useSyncExternalStore(onMedia, () => matchMedia(NARROW).matches, () => false)
  const mac = useSyncExternalStore(noop, () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent), () => true)

  const q = query.trim()
  const words = q.toLowerCase().split(/\s+/)
  const wantsCreate = q.length > 0 && copy.newWords.includes(words[0]!)

  const createResults = useMemo<Result[]>(() => {
    if (!wantsCreate) return []
    const rest = words.slice(1).join(' ')
    return actions
      .filter((a) => !rest || a.keywords.some((k) => k.toLowerCase().includes(rest)) || a.label.toLowerCase().includes(rest))
      .map((a) => ({ key: a.href, title: a.label, meta: copy.create, href: a.href, hue: a.hue, create: true }))
  }, [wantsCreate, words.join(' '), actions, copy.create])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        input.current?.focus()
        input.current?.select()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (q.length < 2 || wantsCreate) {
      setResults([])
      setState('idle')
      return
    }
    const controller = new AbortController()
    setState('loading')
    const timer = setTimeout(async () => {
      try {
        const lists = await Promise.all(
          searchable.map(async (c) => {
            const params = new URLSearchParams({ limit: String(PER_COLLECTION), depth: '0', sort: '-updatedAt' })
            params.set(`where[and][0][${c.titleField}][like]`, q)
            if (c.scoped && tenant) params.set('where[and][1][tenant][equals]', tenant)
            if (c.drafts) params.set('draft', 'true')
            params.set(`select[${c.titleField}]`, 'true')
            const res = await fetch(`${apiRoute}/${c.slug}?${params}`, { credentials: 'include', signal: controller.signal })
            if (!res.ok) return []
            const data = (await res.json()) as { docs: Record<string, unknown>[] }
            return data.docs.map<Result>((d) => ({
              key: `${c.slug}:${String(d.id)}`,
              title: String(d[c.titleField] ?? d.id),
              meta: c.label,
              href: `${adminRoute}/collections/${c.slug}/${String(d.id)}`,
              hue: c.hue,
            }))
          }),
        )
        setResults(lists.flat())
        setState('done')
        setActive(0)
      } catch (err) {
        if ((err as Error).name !== 'AbortError') setState('error')
      }
    }, 180)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [q, wantsCreate, searchable, apiRoute, adminRoute, tenant])

  const items = wantsCreate ? createResults : results
  const showList = open && (wantsCreate || q.length >= 2)
  const listId = `${id}-list`
  const optionId = (i: number) => `${id}-opt-${i}`

  const go = (r: Result | undefined) => {
    if (!r) return
    setOpen(false)
    router.push(r.href)
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setOpen(true)
      setActive((i) => Math.min(i + 1, items.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      go(items[active])
    } else if (e.key === 'Escape') {
      if (query) setQuery('')
      else input.current?.blur()
      setOpen(false)
    }
  }

  return (
    <div className="studio-find" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      <form
        className="studio-find__field"
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          go(items[active])
        }}
      >
        <label htmlFor={`${id}-input`} className="studio-visually-hidden">
          {copy.label}
        </label>
        <SearchIcon />
        <input
          ref={input}
          id={`${id}-input`}
          type="text"
          role="combobox"
          autoComplete="off"
          spellCheck={false}
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList && items[active] ? optionId(active) : undefined}
          placeholder={narrow ? copy.placeholderShort : copy.placeholder}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setOpen(true)
            setActive(0)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
        <kbd className="studio-find__kbd" aria-hidden="true">
          {mac ? '⌘K' : 'Ctrl K'}
        </kbd>
        <button type="submit" className="studio-find__go">
          {copy.button}
        </button>
      </form>

      {showList && (
        <div className="studio-find__panel">
          <ul id={listId} role="listbox" aria-label={copy.label} className="studio-find__list">
            {items.map((r, i) => (
              <li
                key={r.key}
                id={optionId(i)}
                role="option"
                aria-selected={i === active}
                className="studio-find__option"
                data-hue={r.hue}
                onMouseEnter={() => setActive(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => go(r)}
              >
                <span className="studio-chip" data-hue={r.hue} aria-hidden="true" />
                <span className="studio-find__title">{r.title}</span>
                <span className="studio-find__meta">{r.meta}</span>
              </li>
            ))}
          </ul>
          <p className="studio-find__status" role="status">
            {state === 'loading' && !wantsCreate
              ? copy.searching
              : state === 'error'
                ? copy.error
                : items.length === 0 && (state === 'done' || wantsCreate)
                  ? copy.empty.replace('{q}', q)
                  : copy.hint}
          </p>
        </div>
      )}
    </div>
  )
}
