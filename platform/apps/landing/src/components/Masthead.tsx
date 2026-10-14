import Link from 'next/link'

import { mediaURL } from '@/lib/cms'
import { rel, whatsappHref } from '@/lib/format'
import { t } from '@/lib/i18n'
import type { Site } from '@/lib/site'
import type { Media } from '@/lib/types'
import { MenuIcon, WhatsAppIcon } from './icons'
import { hrefFor, localePath } from './links'

/** The catalogue masthead: mark, sections, language and the advisor line. */
export function Masthead({ site, altPath }: { site: Site; altPath: string }) {
  const d = t(site.locale)
  const name = site.brand?.siteName ?? site.tenant.name
  const logo = rel<Media>(site.brand?.logo)
  const items = (site.navigation?.header ?? [])
    .map((item) => ({ label: item.link?.label, href: hrefFor(item.link, site.locale, site.brand?.whatsapp) }))
    .filter((i): i is { label: string; href: string } => Boolean(i.label && i.href))
  const wa = whatsappHref(site.brand?.whatsapp, d.whatsapp)
  const other = site.locale === 'en' ? 'ar' : 'en'
  const bilingual = site.tenant.enabledLocales?.includes(other)

  return (
    <header className="masthead">
      <div className="wrap masthead__row">
        <Link href={localePath('/', site.locale)} className="masthead__mark" aria-label={name}>
          {logo?.url ? (
            <img src={mediaURL(logo.url)!} alt={name} width={logo.width ?? 140} height={logo.height ?? 32} />
          ) : (
            <img src="/lamaison-logo.png" alt={name} width={300} height={119} />
          )}
        </Link>

        {items.length > 0 && (
          <nav className="masthead__nav" aria-label={d.menu}>
            {items.map((i) => (
              <Link key={i.href} href={i.href}>
                {i.label}
              </Link>
            ))}
          </nav>
        )}

        {bilingual && (
          <a className="masthead__lang" href={localePath(altPath, other)} hrefLang={other} lang={other} aria-label={d.languageLabel}>
            {d.languageName}
          </a>
        )}

        {wa && (
          <a className="btn btn--line btn--small" href={wa} target="_blank" rel="noopener">
            <WhatsAppIcon />
            <span className="masthead__cta-text">{d.whatsapp}</span>
            <span className="visually-hidden">{d.whatsappShort}</span>
          </a>
        )}

        <details className="masthead__menu">
          <summary>
            <MenuIcon />
            {d.menu}
          </summary>
          <nav className="masthead__drawer" aria-label={d.menu}>
            {items.map((i) => (
              <Link key={i.href} href={i.href}>
                {i.label}
              </Link>
            ))}
            {bilingual && (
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
