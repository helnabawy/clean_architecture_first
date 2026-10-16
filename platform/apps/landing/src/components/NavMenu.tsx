'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'

import { NavLink } from './NavLink'

export type NavChild = { label: string; href: string }

/**
 * A masthead item with sub-items. Opens on hover for a pointer, on click or
 * Enter for everyone else, and closes on Escape, on a click elsewhere, or when
 * focus leaves it. The trigger is marked current when the visitor is on one of
 * its pages, so the bar still says where they are.
 */
export function NavMenu({ label, items }: { label: string; items: NavChild[] }) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  // Hover already opened it, so the click that follows must not close it again.
  const hovered = useRef(false)
  const id = useId()
  const pathname = usePathname()
  const current = items.some((i) => !i.href.includes('#') && pathname.startsWith(i.href))

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [open])

  return (
    <div
      ref={root}
      className="navmenu"
      data-open={open || undefined}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse') return
        hovered.current = true
        setOpen(true)
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== 'mouse') return
        hovered.current = false
        setOpen(false)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          setOpen(false)
          root.current?.querySelector('button')?.focus()
        }
      }}
      onBlur={(e) => {
        if (!root.current?.contains(e.relatedTarget as Node)) setOpen(false)
      }}
    >
      <button
        type="button"
        className="navmenu__trigger"
        aria-expanded={open}
        aria-controls={id}
        data-current={current || undefined}
        onClick={() => {
          if (hovered.current) {
            hovered.current = false
            setOpen(true)
          } else setOpen((o) => !o)
        }}
      >
        {label}
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      <ul id={id} className="navmenu__list" hidden={!open}>
        {items.map((i) => (
          <li key={i.href}>
            <NavLink href={i.href}>{i.label}</NavLink>
          </li>
        ))}
      </ul>
    </div>
  )
}
