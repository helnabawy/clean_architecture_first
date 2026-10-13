import Link from 'next/link'

import { mediaURL } from '@/lib/cms'
import { whatsappHref, rel } from '@/lib/format'
import { t } from '@/lib/i18n'
import type { Site } from '@/lib/site'
import type { Media } from '@/lib/types'
import { MenuIcon, WhatsAppIcon } from './icons'
import { hrefFor, localePath } from './links'

/** The tar gunwale: mark, navigation, language and the advisor line. */
export function Gunwale({ site, altPath }: { site: Site; altPath: string }) {
  const d = t(site.locale)
  const name = site.brand?.siteName ?? site.tenant.name
  const logo = rel<Media>(site.brand?.logoOnDark)
  const items = (site.navigation?.header ?? [])
    .map((item) => ({ label: item.link?.label, href: hrefFor(item.link, site.locale, site.brand?.whatsapp) }))
    .filter((i): i is { label: string; href: string } => Boolean(i.label && i.href))
  const wa = whatsappHref(site.brand?.whatsapp, d.whatsapp)
  const other = site.locale === 'en' ? 'ar' : 'en'

  return (
    <header className="gunwale tar">
      <div className="wrap gunwale__row">
        <Link href={localePath('/', site.locale)} className="gunwale__mark sign" aria-label={name}>
          {logo?.url ? <img src={mediaURL(logo.url)!} alt={name} width={logo.width ?? 140} height={logo.height ?? 36} /> : name}
        </Link>

        {items.length > 0 && (
          <nav className="gunwale__nav" aria-label={d.menu}>
            {items.map((i) => (
              <Link key={i.href} href={i.href}>
                {i.label}
              </Link>
            ))}
          </nav>
        )}

        {site.tenant.enabledLocales?.includes(other) && (
          <a className="gunwale__lang gunwale__lang--wide" href={localePath(altPath, other)} hrefLang={other} lang={other} aria-label={d.languageLabel}>
            {d.languageName}
          </a>
        )}

        {wa && (
          <a className="btn btn--action" href={wa} target="_blank" rel="noopener">
            <WhatsAppIcon />
            <span className="gunwale__cta-text">{d.whatsapp}</span>
            <span className="visually-hidden">{d.whatsappShort}</span>
          </a>
        )}

        <details className="gunwale__menu">
          <summary>
            <MenuIcon />
            {d.menu}
          </summary>
          <nav className="gunwale__drawer" aria-label={d.menu}>
            {items.map((i) => (
              <Link key={i.href} href={i.href}>
                {i.label}
              </Link>
            ))}
            {site.tenant.enabledLocales?.includes(other) && (
              <a href={localePath(altPath, other)} hrefLang={other} lang={other}>
                {d.languageName}
              </a>
            )}
          </nav>
        </details>
      </div>
    </header>
  )
}
