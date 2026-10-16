'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

/**
 * A masthead link. It marks the page the visitor is on, and it handles the one
 * thing the router gets wrong about a nav: a link to the URL you are already on
 * is a no-op, where a plain anchor would reload and return you to the top. From
 * halfway down a long page that reads as a dead link, so this scrolls instead.
 * Links carrying a hash are left alone — the browser scrolls those itself.
 */
export function NavLink({
  href,
  className,
  children,
  ...rest
}: { href: string; className?: string; children: ReactNode } & { 'aria-label'?: string }) {
  const pathname = usePathname()
  const samePage = !href.includes('#') && (href.split('#')[0] || '/') === pathname

  return (
    <Link
      href={href}
      className={className}
      aria-current={samePage ? 'page' : undefined}
      onClick={(event) => {
        if (!samePage) return
        event.preventDefault()
        // Only the fragment goes, so the router's own state stays correct; left
        // in place, a reload would drop the visitor back at the old section.
        if (window.location.hash) history.replaceState(null, '', href)
        window.scrollTo({ top: 0 })
      }}
      {...rest}
    >
      {children}
    </Link>
  )
}
