import { whatsappHref } from '@/lib/format'
import { t } from '@/lib/i18n'
import type { Site } from '@/lib/site'
import { BrandLogo } from './BrandLogo'
import { MenuIcon, WhatsAppIcon } from './icons'
import { NavLink } from './NavLink'
import { ThemeToggle } from './ThemeToggle'
import { hrefFor, localePath } from './links'

/** The catalogue masthead: mark, sections, language and the advisor line. */
export function Masthead({ site, altPath }: { site: Site; altPath: string }) {
  const d = t(site.locale)
  const name = site.brand?.siteName ?? site.tenant.name
  const items = (site.navigation?.header ?? [])
    .map((item) => ({ label: item.link?.label, href: hrefFor(item.link, site.locale, site.brand?.whatsapp) }))
    .filter((i): i is { label: string; href: string } => Boolean(i.label && i.href))
  const wa = whatsappHref(site.brand?.whatsapp, d.whatsapp)
  const other = site.locale === 'en' ? 'ar' : 'en'
  const bilingual = site.tenant.enabledLocales?.includes(other)

  return (
    <header className="masthead">
      <div className="wrap masthead__row">
        <NavLink href={localePath('/', site.locale)} className="masthead__mark" aria-label={name}>
          <BrandLogo
            site={site}
            size={{ width: 140, height: 32 }}
            fallback={{
              light: { src: '/lamaison-logo.png', width: 300, height: 119 },
              dark: { src: '/lamaison-logo-dark.png', width: 300, height: 119 },
            }}
          />
        </NavLink>

        {items.length > 0 && (
          <nav className="masthead__nav" aria-label={d.menu}>
            {items.map((i) => (
              <NavLink key={i.href} href={i.href}>
                {i.label}
              </NavLink>
            ))}
          </nav>
        )}

        {bilingual && (
          <a className="masthead__lang" href={localePath(altPath, other)} hrefLang={other} lang={other} aria-label={d.languageLabel}>
            {d.languageName}
          </a>
        )}

        <ThemeToggle labels={{ theme: d.theme, toDark: d.themeToDark, toLight: d.themeToLight }} />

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
              <NavLink key={i.href} href={i.href}>
                {i.label}
              </NavLink>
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
