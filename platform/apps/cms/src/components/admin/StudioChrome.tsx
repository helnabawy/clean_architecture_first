'use client'

import { useConfig, useTranslation } from '@payloadcms/ui'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { copyFor } from './copy'

/** The header and nav mark: La Maison's gold mark in place of Payload's hexagon. */
export function StudioIcon() {
  return <img className="studio-icon" src="/studio/mark.png" alt="" width={49} height={67} />
}

/** The home row at the top of the sidebar, so the dashboard has a "you are here" like every other view. */
export function DashboardLink() {
  const { i18n } = useTranslation()
  const {
    config: {
      routes: { admin },
    },
  } = useConfig()
  const here = usePathname() === admin
  const label = copyFor(i18n.language).dashboard

  return (
    <Link href={admin} className={`nav__link studio-home-link${here ? ' active' : ''}`} aria-current={here ? 'page' : undefined}>
      {here && <div className="nav__link-indicator" />}
      <span className="nav__link-label">{label}</span>
    </Link>
  )
}
